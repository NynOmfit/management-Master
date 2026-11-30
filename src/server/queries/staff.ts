import "server-only";
// Everything a staff member can read. Every query filters by the logged-in user's id
// (taken from the session), so one person can never read another person's records.
import { addDays, fromDbDate, monthBounds, todayIST, toDbDate } from "@/lib/dates";
import { sumMoney } from "@/lib/money";
import { targetState } from "@/lib/rules";
import type { SessionUser } from "../auth";
import { db } from "../db";

export type TaskView = {
  id: string;
  title: string;
  description: string | null;
  targetDate: string;
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED";
  assignedUserName?: string;
  titleEn?: string | null;
  descriptionEn?: string | null;
  titleMr?: string | null;
  descriptionMr?: string | null;
  titleHi?: string | null;
  descriptionHi?: string | null;
};

export const toTaskView = (
  t: {
    id: string;
    title: string;
    description: string | null;
    titleEn?: string | null;
    descriptionEn?: string | null;
    titleMr?: string | null;
    descriptionMr?: string | null;
    titleHi?: string | null;
    descriptionHi?: string | null;
    targetDate: Date;
    status: TaskView["status"];
    assignedUser?: { name: string };
  },
  lang: "mr" | "hi" | "en" = "en"
): TaskView => {
  let displayTitle = t.title;
  let displayDesc = t.description;

  if (lang === "mr") {
    displayTitle = t.titleMr || t.title || t.titleEn || t.titleHi || "";
    displayDesc = t.descriptionMr ?? t.description ?? t.descriptionEn ?? t.descriptionHi ?? null;
  } else if (lang === "hi") {
    displayTitle = t.titleHi || t.title || t.titleEn || t.titleMr || "";
    displayDesc = t.descriptionHi ?? t.description ?? t.descriptionEn ?? t.descriptionMr ?? null;
  } else {
    displayTitle = t.titleEn || t.title || t.titleMr || t.titleHi || "";
    displayDesc = t.descriptionEn ?? t.description ?? t.descriptionMr ?? t.descriptionHi ?? null;
  }

  return {
    id: t.id,
    title: displayTitle,
    description: displayDesc,
    targetDate: fromDbDate(t.targetDate),
    status: t.status,
    assignedUserName: t.assignedUser?.name,
    titleEn: t.titleEn,
    descriptionEn: t.descriptionEn,
    titleMr: t.titleMr,
    descriptionMr: t.descriptionMr,
    titleHi: t.titleHi,
    descriptionHi: t.descriptionHi,
  };
};

export async function getStaffHome(user: SessionUser) {
  const today = todayIST();
  const { start, end } = monthBounds(today);
  const [attendance, leaveToday, tasks, money, pendingLeaves, overtime] = await Promise.all([
    db.attendance.findUnique({ where: { userId_date: { userId: user.id, date: toDbDate(today) } } }),
    db.leave.findFirst({ where: { userId: user.id, leaveDate: toDbDate(today), status: "APPROVED" } }),
    db.task.findMany({ where: { assignedUserId: user.id }, select: { status: true, targetDate: true } }),
    db.moneyTransaction.findMany({
      where: { userId: user.id },
      select: { amountGiven: true, amountSpent: true, remainingAmount: true },
    }),
    db.leave.count({ where: { userId: user.id, status: "PENDING" } }),
    db.overtime.aggregate({
      where: { userId: user.id, date: { gte: toDbDate(start), lte: toDbDate(end) } },
      _sum: { totalMinutes: true },
    }),
  ]);

  const counts = { PENDING: 0, IN_PROGRESS: 0, COMPLETED: 0, near: 0 };
  for (const t of tasks) {
    counts[t.status] += 1;
    const state = targetState(fromDbDate(t.targetDate), today, t.status);
    if (state === "near" || state === "today" || state === "passed") counts.near += 1;
  }

  return {
    today,
    attendance: attendance ? { status: attendance.status, markedAt: attendance.markedAt } : null,
    onLeaveToday: Boolean(leaveToday),
    tasks: counts,
    money: sumMoney(money),
    pendingLeaves,
    overtimeMinutesThisMonth: overtime._sum.totalMinutes ?? 0,
  };
}

export async function getMyTasks(user: SessionUser, lang?: "mr" | "hi" | "en"): Promise<TaskView[]> {
  const userLang = lang ?? (user.preferredLanguage as "mr" | "hi" | "en") ?? "mr";
  const rows = await db.task.findMany({
    where: { assignedUserId: user.id },
    orderBy: [{ targetDate: "asc" }, { createdAt: "asc" }],
  });
  return rows.map((r) => toTaskView(r, userLang));
}

export async function getMyMoney(user: SessionUser) {
  const rows = await db.moneyTransaction.findMany({
    where: { userId: user.id },
    orderBy: [{ date: "desc" }, { time: "desc" }, { createdAt: "desc" }],
  });
  return {
    totals: sumMoney(rows),
    rows: rows.map((r) => ({
      id: r.id,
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

export async function getMyAttendance(user: SessionUser) {
  const today = todayIST();
  const { start } = monthBounds(today);
  const from = addDays(today, -60);
  const [rows, leaveToday] = await Promise.all([
    db.attendance.findMany({ where: { userId: user.id, date: { gte: toDbDate(from) } }, orderBy: { date: "desc" } }),
    db.leave.findFirst({ where: { userId: user.id, leaveDate: toDbDate(today), status: "APPROVED" }, select: { id: true } }),
  ]);
  const list = rows.map((r) => ({ id: r.id, date: fromDbDate(r.date), status: r.status, markedAt: r.markedAt }));
  return {
    today,
    todayRecord: list.find((r) => r.date === today) ?? null,
    onLeaveToday: Boolean(leaveToday),
    presentThisMonth: list.filter((r) => r.status === "PRESENT" && r.date >= start).length,
    rows: list,
  };
}

export async function getMyLeaves(user: SessionUser) {
  const rows = await db.leave.findMany({ where: { userId: user.id }, orderBy: { leaveDate: "desc" } });
  return rows.map((r) => ({ id: r.id, leaveDate: fromDbDate(r.leaveDate), reason: r.reason, status: r.status }));
}

export async function getMyOvertime(user: SessionUser) {
  const { start } = monthBounds(todayIST());
  const rows = await db.overtime.findMany({
    where: { userId: user.id },
    orderBy: [{ date: "desc" }, { startTime: "desc" }],
  });
  const list = rows.map((r) => ({
    id: r.id,
    date: fromDbDate(r.date),
    startTime: r.startTime,
    endTime: r.endTime,
    totalMinutes: r.totalMinutes,
    reason: r.reason,
    notes: r.notes,
  }));
  return {
    rows: list,
    monthMinutes: list.filter((r) => r.date >= start).reduce((s, r) => s + r.totalMinutes, 0),
  };
}
