import { expect, test } from "@playwright/test";
import { adminPage, choose, loginStaff, sql, STAFF } from "./helpers";

test("₹1,000 given and ₹850 spent shows ₹150 remaining to the staff member", async ({ page, browser }) => {
  const admin = await adminPage(browser);
  await admin.goto("/admin/money/new");
  await choose(admin, "userId", STAFF.lakshmi.name);
  await admin.locator('input[name="amountGiven"]').fill("1000");
  await admin.locator('input[name="amountSpent"]').fill("850");
  await expect(admin.getByTestId("remaining-preview")).toHaveText("Remaining: ₹150");
  await admin.locator('input[name="reason"]').fill("Groceries");
  await admin.getByTestId("money-form").getByRole("button", { name: "Save" }).click();
  await expect(admin.getByTestId("form-message")).toHaveText("Saved.");

  await loginStaff(page, STAFF.lakshmi.phone); // English
  await page.goto("/money");
  await expect(page.getByTestId("money-given").first()).toHaveText("₹1,000");
  await expect(page.getByTestId("money-spent").first()).toHaveText("₹850");
  await expect(page.getByTestId("money-remaining").first()).toHaveText("₹150");
  await expect(page.getByTestId("money-card")).toContainText("Groceries");
  // never someone else's money
  await expect(page.getByText("पेट्रोल")).toHaveCount(0);
});

test("spent more than given is refused, on screen and in the database", async ({ browser }) => {
  const admin = await adminPage(browser);
  await admin.goto("/admin/money/new");
  await choose(admin, "userId", STAFF.lakshmi.name);
  await admin.locator('input[name="amountGiven"]').fill("500");
  await admin.locator('input[name="amountSpent"]').fill("600");
  await admin.locator('input[name="reason"]').fill("Too much");
  await admin.getByTestId("money-form").getByRole("button", { name: "Save" }).click();
  await expect(admin.getByText("Spent cannot be more than the money given.")).toBeVisible();
  await expect(admin.locator('input[name="amountGiven"]')).toHaveValue("500"); // what was typed is kept

  await admin.locator('input[name="amountGiven"]').fill("-10");
  await admin.locator('input[name="amountSpent"]').fill("0");
  await admin.getByTestId("money-form").getByRole("button", { name: "Save" }).click();
  await expect(admin.getByText("Enter a valid amount, like 500.")).toBeVisible();

  // the database itself also rejects a wrong balance
  const err = await sql(
    `INSERT INTO "MoneyTransaction" (id, "userId", "amountGiven", "amountSpent", "remainingAmount", reason, date, time, "createdById", "updatedAt")
     SELECT 'bad1', id, 1000, 100, 999, 'x', now(), '10:00', id, now() FROM "User" LIMIT 1`,
  ).catch((e: Error) => e.message);
  expect(String(err)).toContain("money_remaining_correct");
});

test("double submit on a slow connection saves only one record", async ({ browser }) => {
  const admin = await adminPage(browser);
  await admin.goto("/admin/money/new");
  await admin.route("**/admin/money/new", async (route) => {
    if (route.request().method() === "POST") await new Promise((r) => setTimeout(r, 1200));
    await route.continue();
  });
  await choose(admin, "userId", STAFF.lakshmi.name);
  await admin.locator('input[name="amountGiven"]').fill("300");
  await admin.locator('input[name="reason"]').fill("Milk double-tap");
  const form = admin.getByTestId("money-form");
  // a double tap, then the browser sending the same form again
  await form.getByRole("button", { name: "Save" }).dblclick();
  await form.evaluate((f) => (f as HTMLFormElement).requestSubmit());
  await expect(admin.getByTestId("form-message")).toHaveText("Saved.", { timeout: 10_000 });
  const rows = await sql(`SELECT id FROM "MoneyTransaction" WHERE reason = 'Milk double-tap'`);
  expect(rows).toHaveLength(1);
});

test("manager updates the spent amount later; remaining follows", async ({ browser }) => {
  const admin = await adminPage(browser);
  const [row] = await sql<{ id: string }>(`SELECT id FROM "MoneyTransaction" WHERE reason = 'Groceries'`);
  await admin.goto(`/admin/money/${row.id}`);
  await admin.locator('input[name="amountSpent"]').fill("900");
  await expect(admin.getByTestId("remaining-preview")).toHaveText("Remaining: ₹100");
  await admin.getByTestId("money-update-form").getByRole("button", { name: "Save" }).click();
  await expect(admin.getByTestId("form-message")).toHaveText("Saved.");
  const [saved] = await sql<{ amountSpent: number; remainingAmount: number }>(
    `SELECT "amountSpent", "remainingAmount" FROM "MoneyTransaction" WHERE id = $1`,
    [row.id],
  );
  expect(saved).toEqual({ amountSpent: 90000, remainingAmount: 10000 });
});
