import { expect, test } from "@playwright/test";
import { loginStaff, STAFF } from "./helpers";

test("Marathi → Hindi → English changes the whole screen and is remembered", async ({ page, browser }) => {
  await loginStaff(page, STAFF.ganesh.phone);
  await expect(page.getByRole("heading", { name: "माझी कामे" })).toBeVisible();
  await expect(page.getByRole("link", { name: "पैसे" })).toBeVisible();

  await page.getByRole("button", { name: "हिंदी" }).first().click();
  await expect(page.getByRole("heading", { name: "मेरे काम" })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "hi");

  await page.getByRole("button", { name: "English" }).first().click();
  await expect(page.getByRole("heading", { name: "My Tasks" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "My Tasks" })).toBeVisible();

  // saved on the profile: a fresh phone shows English after login
  const fresh = await browser.newContext();
  const other = await fresh.newPage();
  await loginStaff(other, STAFF.ganesh.phone);
  await expect(other.getByRole("heading", { name: "My Tasks" })).toBeVisible();

  await page.getByRole("button", { name: "मराठी" }).first().click();
  await expect(page.getByRole("heading", { name: "माझी कामे" })).toBeVisible();
});

test("a new staff member with no data sees calm empty screens", async ({ page }) => {
  await loginStaff(page, STAFF.ganesh.phone);
  await page.goto("/tasks");
  await expect(page.getByText("इथे कोणतेही काम नाही.")).toBeVisible();
  await page.goto("/money");
  await expect(page.getByText("अजून पैशांची नोंद नाही.")).toBeVisible();
  await expect(page.getByTestId("money-remaining")).toHaveText("₹0");
});

test("home shows everything important at once", async ({ page }) => {
  await loginStaff(page, STAFF.sunita.phone);
  await expect(page.getByTestId("home-task-counts")).toContainText("बाकी");
  await expect(page.getByTestId("money-given")).toHaveText("₹2,000");
  await expect(page.getByTestId("money-spent")).toHaveText("₹1,650");
  await expect(page.getByTestId("money-remaining")).toHaveText("₹350");
  await expect(page.getByTestId("home-leave")).toHaveText("1 अर्जावर निर्णय बाकी");
  await expect(page.getByTestId("home-overtime")).toHaveText("या महिन्यात: 3 तास");
});
