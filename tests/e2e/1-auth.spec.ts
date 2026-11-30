import { expect, test } from "@playwright/test";
import { loginAdmin, loginStaff, STAFF } from "./helpers";

test("wrong PIN shows a simple Marathi message, right PIN opens home", async ({ page }) => {
  await page.goto("/login");
  await page.locator('input[name="phone"]').fill(STAFF.sunita.phone);
  await page.locator('input[name="secret"]').fill("9999");
  await page.getByTestId("login-form").locator('button[type="submit"]').click();
  await expect(page.getByTestId("form-message")).toHaveText("मोबाईल नंबर किंवा पिन चुकीचा आहे.");
  // the typed phone number is kept, so the person only fixes the PIN
  await expect(page.locator('input[name="phone"]')).toHaveValue(STAFF.sunita.phone);
  await loginStaff(page, STAFF.sunita.phone);
  await expect(page.getByText("नमस्कार, सुनीता पाटील")).toBeVisible();
});

test("logged-out visitors go to login", async ({ page }) => {
  for (const path of ["/home", "/tasks", "/admin", "/admin/money"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/login$/);
  }
});

test("staff cannot open manager pages", async ({ page }) => {
  await loginStaff(page, STAFF.sunita.phone);
  for (const path of ["/admin", "/admin/money", "/admin/users", "/admin/tasks/new"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/home$/);
  }
});

test("manager is sent to the dashboard, not the staff screens", async ({ page }) => {
  await loginAdmin(page);
  await page.goto("/home");
  await expect(page).toHaveURL(/\/admin$/);
});
