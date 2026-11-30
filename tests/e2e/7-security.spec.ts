import fs from "node:fs";
import path from "node:path";
import { expect, test, type APIRequestContext } from "@playwright/test";
import { adminPage, loginStaff, sql, STAFF, userId } from "./helpers";

/** The id Next.js gave a server action in this build. */
function actionId(name: string): string {
  const manifest = JSON.parse(fs.readFileSync(path.join(".next/server/server-reference-manifest.json"), "utf8"));
  const entry = Object.entries(manifest.node as Record<string, { exportedName: string }>).find(([, v]) => v.exportedName === name);
  if (!entry) throw new Error(`action ${name} not found`);
  return entry[0];
}

/** Call a server action directly, the way the browser does, bypassing every screen. */
async function callAction(request: APIRequestContext, name: string, fields: Record<string, string>) {
  const multipart = new FormData();
  for (const [k, v] of Object.entries(fields)) multipart.append(`_1_${k}`, v);
  multipart.append("0", JSON.stringify([{ ok: false }, "$K1"])); // the root must come last
  return request.post("/home", {
    headers: { "Next-Action": actionId(name), Accept: "text/x-component", Origin: "http://localhost:3100" },
    multipart,
    maxRedirects: 0,
  });
}

test("a direct request from a staff phone cannot run manager actions", async ({ page, browser }) => {
  const lakshmi = await userId(STAFF.lakshmi.phone);
  const fields = { userId: lakshmi, amountGiven: "5000", amountSpent: "0", reason: "SECURITY-CHECK", date: "2026-11-26", time: "10:00" };

  // 1) the same request from the manager works — so the request format is right
  const admin = await adminPage(browser);
  const ok = await callAction(admin.request, "createMoneyAction", { ...fields, reason: "SECURITY-CHECK-ADMIN" });
  expect(ok.status()).toBe(200);
  expect(await sql(`SELECT id FROM "MoneyTransaction" WHERE reason = 'SECURITY-CHECK-ADMIN'`)).toHaveLength(1);

  // 2) from a staff member's session it is refused
  await loginStaff(page, STAFF.sunita.phone);
  await callAction(page.request, "createMoneyAction", fields);
  await callAction(page.request, "createTaskAction", { title: "SECURITY-CHECK", assignedUserId: lakshmi, targetDate: "2026-11-30" });
  await callAction(page.request, "decideLeaveAction", { id: "x", decision: "APPROVED" });
  expect(await sql(`SELECT id FROM "MoneyTransaction" WHERE reason = 'SECURITY-CHECK'`)).toHaveLength(0);
  expect(await sql(`SELECT id FROM "Task" WHERE title = 'SECURITY-CHECK'`)).toHaveLength(0);
});

test("staff cannot mark attendance or ask for leave for someone else", async ({ page }) => {
  await loginStaff(page, STAFF.ganesh.phone);
  const sunita = await userId(STAFF.sunita.phone);
  // extra userId fields are ignored: the person is always taken from the login session
  await callAction(page.request, "applyLeaveAction", { userId: sunita, leaveDate: "2027-01-15", reason: "SECURITY-CHECK" });
  const rows = await sql<{ userId: string }>(`SELECT "userId" FROM "Leave" WHERE reason = 'SECURITY-CHECK'`);
  expect(rows).toHaveLength(1); // the request did save…
  expect(rows[0].userId).toBe(await userId(STAFF.ganesh.phone)); // …but only for the logged-in person
});

test("saving many times in a row never gets stuck", async ({ browser }) => {
  const admin = await adminPage(browser);
  const [row] = await sql<{ id: string }>(`SELECT id FROM "MoneyTransaction" ORDER BY "createdAt" LIMIT 1`);
  for (let i = 0; i < 10; i++) {
    await admin.goto(`/admin/money/${row.id}`);
    await admin.locator('input[name="amountSpent"]').fill(String(100 + i));
    await admin.getByTestId("money-update-form").getByRole("button", { name: "Save" }).click();
    await expect(admin.getByTestId("form-message")).toHaveText("Saved.", { timeout: 4000 });
  }
});
