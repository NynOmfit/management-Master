# Management Master — Phase 1

A simple, mobile-first web app that lets one manager run household staff (maids, cooks, drivers, cleaners):
tasks, money given, attendance, leave and overtime. Marathi is the default language; Hindi and English are one tap away.

**Stack:** Next.js 15 (App Router, Server Actions) · React 19 · TypeScript · Tailwind CSS · PostgreSQL · Prisma 7 · Zod · bcrypt sessions · Vitest · Playwright

---

## 1. Project structure

```text
management-master/
  prisma/
    schema.prisma              database models
    migrations/                SQL migrations (incl. CHECK rules for money)
    seed.ts                    first manager (+ optional demo data)
  prisma.config.ts             Prisma settings (reads DATABASE_URL)
  src/
    middleware.ts              no session cookie → /login (first, cheap gate only)
    i18n/                      en.ts (all keys) · mr.ts · hi.ts · index.ts (t(), languages)
    lib/                       pure logic, shared by server and screens
      money.ts                 paise, ₹ formatting, remaining = given − spent
      dates.ts                 IST "today", date/time helpers
      rules.ts                 overtime minutes, target-date state, phone rules
      validation.ts            Zod schemas; every error is a translation key
      format.ts                dates/₹/hours in the chosen language
    server/                    server-only code
      db.ts                    Prisma client (pg adapter)
      auth.ts                  login, sessions, requireUser/requireAdmin/requireStaff
      i18n.ts                  current language for a request
      lookups.ts               small shared lookups
      actions/                 every write (Server Actions): auth, users, tasks, money,
                               attendance, leaves, overtime
      queries/staff.ts         reads for staff — always filtered by the session user
      queries/admin.ts         reads for the manager
    components/
      ui/                      Button, Card, StatusBadge, BackLink, EmptyState, Stat
      forms/ActionForm.tsx     form system: messages, field errors, no double submit
      layout/                  BottomNavigation, SideNavigation, LanguageSwitcher, UserHeader
      domain/                  TaskCard, MoneyCard/MoneyFlow, AttendanceCard, LeaveCard, OvertimeCard
      admin/                   manager forms, filter bar
      staff/                   leave form
    app/
      login/                   staff (phone + PIN) and manager (phone + password) login
      (staff)/                 home, tasks, money, more, attendance, leave, overtime
      admin/                   dashboard, tasks, money, attendance, leaves, overtime, users, more
  tests/
    unit/                      Vitest: money, dates/rules, validation, translations
    e2e/                       Playwright: real browser, real server, test database
```

## 2. Database schema

Seven tables (see `prisma/schema.prisma`). Money is stored in **paise** (integers) so there are no rounding errors; calendar dates use the `DATE` type in Indian time.

| Table | Main fields | Rules |
| --- | --- | --- |
| `User` | name, phone (unique), role `ADMIN`/`STAFF`, preferredLanguage `mr`/`hi`/`en`, active, secretHash, failedLogins, lockedUntil | PIN/password stored only as a bcrypt hash |
| `Session` | tokenHash, userId, expiresAt | only the SHA-256 of the cookie token is stored |
| `Task` | title, description, assignedUserId, targetDate, status `PENDING`/`IN_PROGRESS`/`COMPLETED`, createdById, requestId | `requestId` unique → a double tap cannot create two tasks |
| `MoneyTransaction` | userId, amountGiven, amountSpent, remainingAmount, reason, date, time, notes, createdById, requestId | database CHECKs: given > 0, 0 ≤ spent ≤ given, **remaining = given − spent**; `requestId` unique |
| `Attendance` | userId, date, status `PRESENT`/`ABSENT`, markedAt, markedById | unique (userId, date) → never two records for one day |
| `Leave` | userId, leaveDate, reason, status `PENDING`/`APPROVED`/`REJECTED`, approvedById, approvedAt | unique (userId, leaveDate) |
| `Overtime` | userId, date, startTime, endTime, totalMinutes, reason, notes, createdById, requestId | totalMinutes > 0, calculated on the server |

## 3. Authentication flow

- **Staff:** mobile number + 4-digit PIN (the manager sets it and can reset it). No email, no OTP, no password rules to remember.
- **Manager:** mobile number + password (8+ characters), via "Manager login" on the login page.
- On success a random 32-byte token is put in an `httpOnly`, `SameSite=Lax` (and `Secure` in production) cookie for 30 days; only its hash is in the database.
- 5 wrong tries lock the account for 15 minutes. Unknown numbers take the same time as wrong PINs.
- Turning an account off, or changing its PIN, logs that person out everywhere.
- **Authorization is on the server, every time:** each page and each action calls `requireStaff()` / `requireAdmin()`. Staff reads use the user id from the session, never from the request. Staff writes are filtered by ownership in the database query itself (e.g. `UPDATE … WHERE id = ? AND assignedUserId = me`). Hiding things on screen is never the protection.

## 4. Manager flow

1. Log in → **Dashboard**: today's present / absent / on-leave, pending leave requests, task counts, money and overtime totals (filter by staff member and dates).
2. **Staff** → add a person (name, phone, language, PIN); edit, reset PIN, turn off.
3. **Tasks** → New task (work, staff member, Target Date, instructions) → follow status; edit or change status.
4. **Money** → Record money (amount given, spent, reason, date, time, notes). The remaining amount is shown live and calculated again on the server. "Update spent" later when the receipt comes back.
5. **Attendance** → pick a date → see everyone → correct with "Mark present / Mark absent".
6. **Leave** → Approve / Reject pending requests.
7. **Overtime** → Record overtime (staff, date, start, end, reason). Total hours are calculated.

## 5. Staff flow

1. Choose language (मराठी | हिंदी | English) → enter mobile number and PIN.
2. **Home** shows everything at once: the big **उपस्थिती लावा** button, task counts, money given → spent → remaining, leave status, overtime this month.
3. **Tasks** → Pending / Completed tabs; each card shows the Target Date and a gentle note when it is close. "काम सुरू केले" / "काम पूर्ण झाले".
4. **Money** → own records only, with given → spent → remaining.
5. **More** → Attendance history, Leave (ask + status), Overtime, language, log out.

Navigation — Staff: `Home | Tasks | Money | More`. Manager: sidebar on desktop; `Dashboard | Tasks | Money | Staff | More` on phones.

## 6. Main screens

| Staff (phone) | Manager |
| --- | --- |
| `/login`, `/home`, `/tasks`, `/money`, `/more`, `/attendance`, `/leave`, `/overtime` | `/admin`, `/admin/tasks` (+ new / edit), `/admin/money` (+ new / update), `/admin/attendance`, `/admin/leaves`, `/admin/overtime` (+ new), `/admin/users` (+ new / edit) |

Design: warm parchment background, forest green and terracotta, Cormorant Garamond + Tiro Devanagari headings, Mukta for reading (Latin + Devanagari), line icons, status "stamps" that always show an icon and a word, 56 px+ touch targets, 17–18 px text, no tables on phones. All text colours meet WCAG AA contrast.

## 7. How to run locally

Requirements: Node.js 20+ and PostgreSQL 14+.

```bash
npm install                      # also runs `prisma generate`
cp .env.example .env             # then fill in DATABASE_URL and the first manager
npx prisma migrate deploy        # creates the tables
npm run db:seed                  # creates the manager (and demo staff if SEED_DEMO_DATA="true")
npm run dev                      # http://localhost:3000
```

Production: `npm run build && npm start` behind HTTPS.

Demo logins (with `SEED_DEMO_DATA="true"`): staff `9876500001`…`9876500004`, PIN `1234`; manager = `SEED_ADMIN_PHONE` / `SEED_ADMIN_PASSWORD`.

## 8. Environment variables

| Variable | Needed for | Example |
| --- | --- | --- |
| `DATABASE_URL` | the app | `postgresql://user:pass@localhost:5432/management_master` |
| `SEED_ADMIN_NAME` | `db:seed` | `Manager` |
| `SEED_ADMIN_PHONE` | `db:seed` | `9000000000` (10-digit Indian mobile) |
| `SEED_ADMIN_PASSWORD` | `db:seed` | 8+ characters |
| `SEED_DEMO_DATA` | `db:seed` | `"true"` adds 4 demo staff + sample data |
| `TEST_DATABASE_URL` | `npm run test:e2e` | a **separate** database — it is wiped before each run |
| `INSECURE_COOKIES` | only for testing a production build over plain `http` on a LAN | `"true"` (never on the internet) |

## 9. How to test

```bash
npm test                 # unit tests (money, dates, rules, validation, translations)
npm run typecheck
npm run test:e2e         # builds the app, wipes TEST_DATABASE_URL, seeds it, runs real browsers
```

End-to-end tests cover real behaviour (phone-size screen unless noted):

- tapping Present twice, a second stale tab, a slow connection, a refresh → still one attendance record
- manager creates a task → staff completes it → manager sees it completed
- ₹1,000 given, ₹850 spent → staff sees ₹150; spent > given refused on screen and by the database
- double submit on a slow connection → one money record
- staff asks for leave → manager approves → staff sees मंजूर; same date twice refused
- overtime 18:00–20:30 → staff sees "2 तास 30 मिनिटे"
- Marathi → Hindi → English switches the whole screen, remembered after reload and on a new phone
- 320 px wide screen with long Marathi text → no sideways scrolling
- new staff with no data → calm empty screens
- **security:** staff opening manager pages, tampering a hidden task id, calling manager-only server actions directly, and sending someone else's user id → all refused, database unchanged
- saving ten times in a row never hangs

## 10. Phase 2 recommendations

Built so these slot in without rework:

1. **Reminders** — WhatsApp/SMS or web push for "mark attendance", target dates and leave decisions (actions already return clear events).
2. **Staff log their own spends** with a receipt photo (needs file storage); the manager approves. The money table and balance rule stay the same.
3. **Attendance automation** — check-out time, auto-absent at day end, optional selfie or location check.
4. **Shifts & overtime rules** — store shift times per person; overtime calculated automatically, then approved.
5. **Monthly reports & payroll** — attendance + leave + overtime + advances per month, export to PDF/Excel.
6. **Audit log** for every money/attendance edit (who changed what, when).
7. **Recurring tasks** (daily/weekly chores) and a photo when a task is done.
8. **Several homes / several managers** — add a `householdId` to each table.
9. **Installable app (PWA)** with an offline "mark present" queue for poor networks.
10. **Voice/picture help** for staff who read little — audio labels in Marathi/Hindi.

Decide these from what the ~20 pilot users actually struggle with.

---

### Notes

- Prisma 7 uses the `pg` driver adapter (no Rust query engine at runtime).
- The app has no route-level `loading.tsx` on purpose: in testing, a root loading boundary occasionally left a form stuck on "Saving…" after a save; without it, saves never hung in 60 repeated tries and all tests are stable.
- Staff can change only the status of their own tasks (Start / Done); everything else on the staff side is read-only except attendance and leave requests.
