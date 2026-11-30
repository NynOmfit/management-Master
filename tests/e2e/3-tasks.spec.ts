import { expect, test } from "@playwright/test";
import { adminPage, choose, loginStaff, noHorizontalScroll, sql, STAFF } from "./helpers";

test("manager creates a task, staff completes it, manager sees it completed", async ({ page, browser }) => {
  const admin = await adminPage(browser);
  await admin.goto("/admin/tasks/new");
  await admin.locator('input[name="title"]').fill("भांडी घासा");
  await choose(admin, "assignedUserId", STAFF.sunita.name);
  await admin.locator('textarea[name="description"]').fill("दुपारच्या जेवणानंतर");
  await admin.getByTestId("task-form").getByRole("button", { name: "Save" }).click();
  await expect(admin.getByTestId("form-message")).toHaveText("Task saved.");
  await expect(admin.locator('input[name="title"]')).toHaveValue(""); // form cleared for the next task

  await loginStaff(page, STAFF.sunita.phone);
  await page.goto("/tasks");
  const card = page.getByTestId("task-card").filter({ hasText: "भांडी घासा" });
  await expect(card).toContainText("लक्ष्य तारीख आज आहे");
  await expect(card).toContainText("बाकी");
  await card.getByRole("button", { name: "काम पूर्ण झाले" }).click();
  await expect(page.getByTestId("task-card").filter({ hasText: "भांडी घासा" })).toHaveCount(0);
  await page.goto("/tasks?show=done");
  await expect(page.getByTestId("task-card").filter({ hasText: "भांडी घासा" })).toContainText("पूर्ण");

  await admin.goto("/admin/tasks?status=COMPLETED");
  await expect(admin.getByTestId("task-card").filter({ hasText: "भांडी घासा" })).toContainText("Completed");
});

test("staff only see their own tasks and cannot change someone else's task", async ({ page }) => {
  await loginStaff(page, STAFF.sunita.phone);
  await page.goto("/tasks");
  await expect(page.getByText("गाड़ी की सर्विसिंग करवाएं")).toHaveCount(0); // Ramesh's task

  const [other] = await sql<{ id: string; status: string }>(
    `SELECT t.id, t.status FROM "Task" t JOIN "User" u ON u.id = t."assignedUserId" WHERE u.phone = $1 LIMIT 1`,
    [STAFF.ramesh.phone],
  );
  // Tamper with the hidden id in the page, as an attacker would, then press the button.
  await page.waitForLoadState("networkidle");
  const card = page.getByTestId("task-card").first();
  await card.locator('input[name="taskId"]').evaluate((el, id) => ((el as HTMLInputElement).value = id), other.id);
  await card.getByRole("button", { name: "काम पूर्ण झाले" }).click();
  await expect(page.getByTestId("form-message")).toHaveText("ही माहिती सापडली नाही.");
  const [after] = await sql<{ status: string }>(`SELECT status FROM "Task" WHERE id = $1`, [other.id]);
  expect(after.status).toBe(other.status);
  // and Sunita's own card was not touched either
  await expect(card).toBeVisible();
});

test("required fields are explained in simple words", async ({ browser }) => {
  const admin = await adminPage(browser);
  await admin.goto("/admin/tasks/new");
  await admin.getByTestId("task-form").getByRole("button", { name: "Save" }).click();
  await expect(admin.getByTestId("form-message")).toHaveText("Please check the boxes marked in red.");
  await expect(admin.getByText("Please fill this.")).toBeVisible();
  await expect(admin.getByText("Choose a staff member.")).toBeVisible();
});

test("long Marathi text fits on a small phone", async ({ page, browser }) => {
  const admin = await adminPage(browser);
  await admin.goto("/admin/tasks/new");
  const long = "दिवाणखान्यातील सर्व खिडक्या, पडदे, पंखे आणि कपाटांवरील धूळ स्वच्छ करून नंतर फरशी ओल्या कापडाने पुसून घ्या";
  await admin.locator('input[name="title"]').fill(long);
  await choose(admin, "assignedUserId", STAFF.sunita.name);
  await admin.getByTestId("task-form").getByRole("button", { name: "Save" }).click();
  await expect(admin.getByTestId("form-message")).toHaveText("Task saved.");

  await page.setViewportSize({ width: 320, height: 640 });
  await loginStaff(page, STAFF.sunita.phone);
  for (const path of ["/home", "/tasks", "/money", "/more", "/leave", "/attendance", "/overtime"]) {
    await page.goto(path);
    await noHorizontalScroll(page);
  }
});
