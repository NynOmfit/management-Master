import "server-only";
// Manager-only reads. Every page that calls these first calls requireAdmin().
import { fromDbDate, isValidDateString, todayIST, toDbDate } from "@/lib/dates";
import { sumMoney } from "@/lib/money";
import { targetState } from "@/lib/rules";
import { db } from "../db";
import { toTaskView } from "./staff";

export type RangeFilter = { userId?: string; from?: string; to?: string };

/** Clean up filter values that came from the address bar. */
export function readFilter(params: Record<string, string | string[] | undefined>): RangeFilter {
  const pick = (k: string) => (typeof params[k] === "string" ? (params[k] as string) : undefined);
  const from = pick("from");
  const to = pick("to");
  const userId = pick("user");
  return {
    userId: userId && userId.length <= 64 ? userId : undefined,
    from: from && isValidDateString(from) ? from : undefined,
    to: to && isValidDateString(to) ? to : undefined,
  };
}

function dateWhere(f: RangeFilter) {
  if (!f.from && !f.to) return undefined;
  return { ...(f.from ? { gte: toDbDate(f.from) } : {}), ...(f.to ? { lte: toDbDate(f.to) } : {}) };
}

export async function listStaff(opts: { includeInactive?: boolean } = {}) {
  return db.user.findMany({
    where: { role: "STAFF", ...(opts.includeInactive ? {} : { active: true }) },
    orderBy: { name: "asc" },
    select: { id: true, name: true, phone: true, active: true },
  });
}

export async function listUsers() {
  return db.user.findMany({
    orderBy: [{ active: "desc" }, { role: "asc" }, { name: "asc" }],
    select: { id: true, name: true, phone: true, role: true, active: true, preferredLanguage: true },
  });
}

export async function getUser(id: string) {
  return db.user.findUnique({
    where: { id },
    select: { id: true, name: true, phone: true, role: true, active: true, preferredLanguage: true },
  });
}

export async function listTasks(filter: { userId?: string; status?: string }, lang: "mr" | "hi" | "en" = "en") {
  const status = ["PENDING", "IN_PROGRESS", "COMPLETED"].includes(filter.status ?? "")
    ? (filter.status as "PENDING" | "IN_PROGRESS" | "COMPLETED")
    : undefined;
  const rows = await db.task.findMany({
    where: { ...(filter.userId ? { assignedUserId: filter.userId } : {}), ...(status ? { status } : {}) },
    include: { assignedUser: { select: { name: true } } },
    orderBy: [{ targetDate: "asc" }, { createdAt: "asc" }],
  });
  return rows.map((r) => toTaskView(r, lang));
}

export async function getTask(id: string, lang: "mr" | "hi" | "en" = "en") {
  const t = await db.task.findUnique({ where: { id } });
  return t ? { ...toTaskView(t, lang), assignedUserId: t.assignedUserId } : null;
}

export async function listMoney(f: RangeFilter) {
  const rows = await db.moneyTransaction.findMany({
    where: { ...(f.userId ? { userId: f.userId } : {}), ...(dateWhere(f) ? { date: dateWhere(f) } : {}) },
    include: { user: { select: { name: true } } },
    orderBy: [{ date: "desc" }, { time: "desc" }, { createdAt: "desc" }],
  });
  return {
    totals: sumMoney(rows),
    rows: rows.map((r) => ({
      id: r.id,
      userName: r.user.name,
      amountGiven: r.amountGiven,
      amountSpent: r.amountSpent,
      remainingAmount: r.remainingAmount,
      reason: r.reason,
      date: fromDbDate(r.date),
      time: r.time,
      notes: r.notes,
    })),
  };
}

export async function getMoney(id: string) {
  const r = await db.moneyTransaction.findUnique({ where: { id }, include: { user: { select: { name: true } } } });
  return r
    ? {
        id: r.id,
        userName: r.user.name,
        amountGiven: r.amountGiven,
        amountSpent: r.amountSpent,
        remainingAmount: r.remainingAmount,
        reason: r.reason,
        date: fromDbDate(r.date),
        time: r.time,
        notes: r.notes,
      }
    : null;
}

export type DayStatus = "PRESENT" | "ABSENT" | "LEAVE" | "NOT_MARKED";

/** Every active staff member with their attendance on one date. */
export async function attendanceForDate(date: string) {
  const day = toDbDate(date);
  const [staff, records, leaves] = await Promise.all([
    listStaff(),
    db.attendance.findMany({ where: { date: day } }),
    db.leave.findMany({ where: { leaveDate: day, status: "APPROVED" }, select: { userId: true } }),
  ]);
  const byUser = new Map(records.map((r) => [r.userId, r]));
  const onLeave = new Set(leaves.map((l) => l.userId));
  return staff.map((s) => {
    const rec = byUser.get(s.id);
    const status: DayStatus = rec ? rec.status : onLeave.has(s.id) ? "LEAVE" : "NOT_MARKED";
    return { userId: s.id, name: s.name, status, markedAt: rec?.markedAt ?? null };
  });
}

export async function listLeaves() {
  const rows = await db.leave.findMany({
    include: { user: { select: { name: true } } },
    orderBy: [{ leaveDate: "desc" }, { createdAt: "desc" }],
    take: 200,
  });
  return rows.map((r) => ({
    id: r.id,
    userName: r.user.name,
    leaveDate: fromDbDate(r.leaveDate),
    reason: r.reason,
    status: r.status,
  }));
}

export async function listOvertime(f: RangeFilter) {
  const rows = await db.overtime.findMany({
    where: { ...(f.userId ? { userId: f.userId } : {}), ...(dateWhere(f) ? { date: dateWhere(f) } : {}) },
    include: { user: { select: { name: true } } },
    orderBy: [{ date: "desc" }, { startTime: "desc" }],
  });
  return rows.map((r) => ({
    id: r.id,
    userId: r.userId,
    userName: r.user.name,
    date: fromDbDate(r.date),
    startTime: r.startTime,
    endTime: r.endTime,
    totalMinutes: r.totalMinutes,
    reason: r.reason,
    notes: r.notes,
  }));
}

export async function getDashboard(f: RangeFilter) {
  const today = todayIST();
  const [tasks, money, attendance, pendingLeaves, overtime] = await Promise.all([
    db.task.findMany({
      where: f.userId ? { assignedUserId: f.userId } : {},
      select: { status: true, targetDate: true },
    }),
    listMoney(f),
    attendanceForDate(today),
    db.leave.count({ where: { status: "PENDING" } }),
    listOvertime(f),
  ]);

  const taskCounts = { total: tasks.length, PENDING: 0, IN_PROGRESS: 0, COMPLETED: 0, near: 0 };
  for (const t of tasks) {
    taskCounts[t.status] += 1;
    const s = targetState(fromDbDate(t.targetDate), today, t.status);
    if (s === "near" || s === "today" || s === "passed") taskCounts.near += 1;
  }

  const att = { present: 0, absent: 0, leave: 0 };
  for (const a of attendance) {
    if (a.status === "PRESENT") att.present += 1;
    else if (a.status === "LEAVE") att.leave += 1;
    else att.absent += 1; // marked absent or not marked yet
  }

  const byUser = new Map<string, { name: string; minutes: number }>();
  const byDate = new Map<string, number>();
  let otTotal = 0;
  for (const o of overtime) {
    otTotal += o.totalMinutes;
    const u = byUser.get(o.userId) ?? { name: o.userName, minutes: 0 };
    u.minutes += o.totalMinutes;
    byUser.set(o.userId, u);
    byDate.set(o.date, (byDate.get(o.date) ?? 0) + o.totalMinutes);
  }

  return {
    today,
    tasks: taskCounts,
    money: money.totals,
    attendance: { ...att, pendingLeaves },
    overtime: {
      total: otTotal,
      byUser: [...byUser.values()].sort((a, b) => b.minutes - a.minutes),
      byDate: [...byDate.entries()].map(([date, minutes]) => ({ date, minutes })).slice(0, 10),
    },
  };
}
