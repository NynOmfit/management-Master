import { expect, test } from "@playwright/test";
import { adminPage, choose, loginStaff, STAFF } from "./helpers";

const inDays = (n: number) => {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
  const d = new Date(`${today}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

test("staff asks for leave, manager approves, staff sees 'approved'", async ({ page, browser }) => {
  await loginStaff(page, STAFF.ganesh.phone); // Marathi
  await page.goto("/leave");
  await page.locator('input[name="leaveDate"]').fill(inDays(2));
  await page.locator('textarea[name="reason"]').fill("दवाखान्यात जायचे आहे");
  await page.getByTestId("leave-form").getByRole("button", { name: "रजा मागा" }).click();
  await expect(page.getByTestId("form-message")).toHaveText("रजेचा अर्ज पाठवला.");
  await expect(page.getByTestId("leave-card").first()).toContainText("निर्णय बाकी");
  await expect(page.getByText("गावी लग्न आहे")).toHaveCount(0); // Sunita's leave is not visible

  // same date again → friendly message, no duplicate
  await page.locator('input[name="leaveDate"]').fill(inDays(2));
  await page.locator('textarea[name="reason"]').fill("पुन्हा");
  await page.getByTestId("leave-form").getByRole("button", { name: "रजा मागा" }).click();
  await expect(page.getByText("या तारखेसाठी रजा आधीच मागितली आहे.")).toBeVisible();

  const admin = await adminPage(browser);
  await admin.goto("/admin/leaves");
  const card = admin.getByTestId("leave-card").filter({ hasText: STAFF.ganesh.name });
  await card.getByRole("button", { name: "Approve" }).click();
  await expect(admin.getByTestId("leave-card").filter({ hasText: STAFF.ganesh.name })).toContainText("Approved");

  await page.reload();
  await expect(page.getByTestId("leave-card").first()).toContainText("मंजूर");
});

test("manager records overtime; staff sees hours in their language", async ({ page, browser }) => {
  const admin = await adminPage(browser);
  await admin.goto("/admin/overtime/new");
  await choose(admin, "userId", STAFF.ganesh.name);
  await admin.locator('input[name="startTime"]').fill("20:30");
  await admin.locator('input[name="endTime"]').fill("18:00");
  await admin.locator('input[name="reason"]').fill("Dinner party");
  await admin.getByTestId("overtime-form").getByRole("button", { name: "Save" }).click();
  await expect(admin.getByText("End time must be after start time.")).toBeVisible();

  await admin.locator('input[name="startTime"]').fill("18:00");
  await admin.locator('input[name="endTime"]').fill("20:30");
  await expect(admin.getByTestId("ot-preview")).toHaveText("Total hours: 2 hr 30 min");
  await admin.getByTestId("overtime-form").getByRole("button", { name: "Save" }).click();
  await expect(admin.getByTestId("form-message")).toHaveText("Overtime saved.");

  await loginStaff(page, STAFF.ganesh.phone);
  await expect(page.getByTestId("home-overtime")).toHaveText("या महिन्यात: 2 तास 30 मिनिटे");
  await page.goto("/overtime");
  await expect(page.getByTestId("overtime-card")).toContainText("Dinner party");
  await expect(page.getByTestId("overtime-card")).toContainText("2 तास 30 मिनिटे");
});
