import { execSync } from "node:child_process";
import { Client } from "pg";

/** Wipe the TEST database and load the demo data (manager + 4 staff with PIN 1234). */
export default async function globalSetup() {
  const url = process.env.TEST_DATABASE_URL!;
  const client = new Client({ connectionString: url });
  await client.connect();
  await client.query(
    'TRUNCATE "Session", "Task", "MoneyTransaction", "Attendance", "Leave", "Overtime", "User" RESTART IDENTITY CASCADE',
  );
  await client.end();
  execSync("npx tsx prisma/seed.ts", {
    stdio: "inherit",
    env: {
      ...process.env,
      DATABASE_URL: url,
      SEED_ADMIN_NAME: "Manager",
      SEED_ADMIN_PHONE: "9000000000",
      SEED_ADMIN_PASSWORD: "admin12345",
      SEED_DEMO_DATA: "true",
    },
  });
}
