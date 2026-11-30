import { expect, test } from "@playwright/test";
import { adminPage, loginStaff, sql, STAFF, userId } from "./helpers";

const countToday = async (phone: string) =>
  Number(
    (
      await sql<{ n: string }>(
        `SELECT count(*) n FROM "Attendance" WHERE "userId" = $1 AND date = (now() AT TIME ZONE 'Asia/Kolkata')::date`,
        [await userId(phone)],
      )
    )[0].n,
  );

test("mark present once; tapping twice or refreshing never creates a duplicate", async ({ page }) => {
  await loginStaff(page, STAFF.sunita.phone);
  const button = page.getByRole("button", { name: "उपस्थिती लावा" });
  await button.dblclick(); // accidental double tap
  await expect(page.getByTestId("attendance-done")).toContainText("आजची उपस्थिती लागली आहे");
  await page.reload();
  await expect(page.getByTestId("attendance-done")).toBeVisible();
  expect(await countToday(STAFF.sunita.phone)).toBe(1);
});

test("a second (stale) tab shows 'already marked' instead of saving again", async ({ page, context }) => {
  await loginStaff(page, STAFF.ramesh.phone); // Hindi
  const second = await context.newPage();
  await second.goto("/home");
  await page.getByRole("button", { name: "उपस्थित दर्ज करें" }).click();
  await expect(page.getByTestId("attendance-done")).toBeVisible();
  await second.getByRole("button", { name: "उपस्थित दर्ज करें" }).click();
  await expect(second.getByTestId("attendance-done")).toBeVisible();
  expect(await countToday(STAFF.ramesh.phone)).toBe(1);
});

test("slow internet: the button shows it is saving and still saves only once", async ({ page }) => {
  await loginStaff(page, STAFF.lakshmi.phone); // English
  await page.route("**/home", async (route) => {
    if (route.request().method() === "POST") await new Promise((r) => setTimeout(r, 1500));
    await route.continue();
  });
  const button = page.getByRole("button", { name: "Mark Present" });
  await button.click();
  await expect(page.getByRole("button", { name: "Saving…" })).toBeDisabled();
  await page.getByRole("button", { name: "Saving…" }).click({ force: true }).catch(() => {});
  await expect(page.getByTestId("attendance-done")).toBeVisible({ timeout: 10_000 });
  expect(await countToday(STAFF.lakshmi.phone)).toBe(1);
});

test("manager sees everyone's attendance and can correct it", async ({ browser }) => {
  const admin = await adminPage(browser);
  await admin.goto("/admin/attendance");
  const sunita = admin.getByTestId("attendance-row").filter({ hasText: STAFF.sunita.name });
  await expect(sunita).toContainText("Present");
  const ganesh = admin.getByTestId("attendance-row").filter({ hasText: STAFF.ganesh.name });
  await expect(ganesh).toContainText("Not marked");
  await ganesh.getByRole("button", { name: "Mark absent" }).click();
  await expect(ganesh).toContainText("Absent");
  await ganesh.getByRole("button", { name: "Mark present" }).click();
  await expect(ganesh).toContainText("Present");
  // undo for later tests: remove Ganesh's record
  await sql(`DELETE FROM "Attendance" WHERE "userId" = $1`, [await userId(STAFF.ganesh.phone)]);
});
