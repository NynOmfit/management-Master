import { expect, type Browser, type Page } from "@playwright/test";
import { Client } from "pg";

export const STAFF = {
  sunita: { phone: "9876500001", name: "सुनीता पाटील" }, // Marathi
  ramesh: { phone: "9876500002", name: "रमेश यादव" }, // Hindi
  lakshmi: { phone: "9876500003", name: "Lakshmi Iyer" }, // English
  ganesh: { phone: "9876500004", name: "गणेश जाधव" }, // Marathi, no data
};
export const PIN = "1234";
export const ADMIN = { phone: "9000000000", password: "admin12345" };

export async function sql<T = Record<string, unknown>>(query: string, params: unknown[] = []): Promise<T[]> {
  const client = new Client({ connectionString: process.env.TEST_DATABASE_URL });
  await client.connect();
  try {
    return (await client.query(query, params)).rows as T[];
  } finally {
    await client.end();
  }
}

export async function userId(phone: string): Promise<string> {
  return (await sql<{ id: string }>('SELECT id FROM "User" WHERE phone = $1', [phone]))[0].id;
}

const loginButton = (page: Page) => page.getByTestId("login-form").locator('button[type="submit"]');

export async function loginStaff(page: Page, phone: string, pin = PIN) {
  await page.goto("/login");
  await page.locator('input[name="phone"]').fill(phone);
  await page.locator('input[name="secret"]').fill(pin);
  await loginButton(page).click();
  await page.waitForURL("**/home");
  await expect(page.locator("#att-title")).toBeVisible();
}

export async function loginAdmin(page: Page) {
  await page.goto("/login?as=manager");
  await page.locator('input[name="phone"]').fill(ADMIN.phone);
  await page.locator('input[name="secret"]').fill(ADMIN.password);
  await loginButton(page).click();
  await page.waitForURL("**/admin");
}

/** A separate browser for the manager (desktop size), so staff and manager can act side by side. */
export async function adminPage(browser: Browser) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: "en-IN", timezoneId: "Asia/Kolkata" });
  const page = await ctx.newPage();
  await loginAdmin(page);
  return page;
}

/** Pick an option in a <select> by the visible text. */
export async function choose(page: Page, name: string, label: string) {
  await page.locator(`select[name="${name}"]`).selectOption({ label });
}

export async function noHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
}
