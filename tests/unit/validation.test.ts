import { describe, expect, it } from "vitest";
import { leaveSchema, moneyCreateSchema, overtimeSchema, parseForm, userCreateSchema } from "@/lib/validation";

const fd = (o: Record<string, string>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(o)) f.set(k, v);
  return f;
};

describe("validation gives simple translated messages", () => {
  const money = { userId: "u1", amountGiven: "1000", amountSpent: "850", reason: "Groceries", date: "2026-11-26", time: "10:30" };

  it("accepts a correct money record and converts to paise", () => {
    const r = parseForm(moneyCreateSchema, fd(money));
    expect(r.success && r.data).toMatchObject({ amountGiven: 100000, amountSpent: 85000, notes: null });
  });

  it("empty spent means 0", () => {
    const r = parseForm(moneyCreateSchema, fd({ ...money, amountSpent: "" }));
    expect(r.success && r.data.amountSpent).toBe(0);
  });

  it("rejects spent > given, bad amounts and missing reason", () => {
    const a = parseForm(moneyCreateSchema, fd({ ...money, amountSpent: "1200" }));
    expect(!a.success && a.state.fieldErrors?.amountSpent).toBe("err.spentMore");
    const b = parseForm(moneyCreateSchema, fd({ ...money, amountGiven: "-5" }));
    expect(!b.success && b.state.fieldErrors?.amountGiven).toBe("err.amount");
    const c = parseForm(moneyCreateSchema, fd({ ...money, amountGiven: "0" }));
    expect(!c.success && c.state.fieldErrors?.amountGiven).toBe("err.amountZero");
    const d = parseForm(moneyCreateSchema, fd({ ...money, reason: "   " }));
    expect(!d.success && d.state.fieldErrors?.reason).toBe("err.required");
  });

  it("overtime end must be after start", () => {
    const r = parseForm(overtimeSchema, fd({ userId: "u1", date: "2026-11-26", startTime: "21:00", endTime: "18:00", reason: "x" }));
    expect(!r.success && r.state.fieldErrors?.endTime).toBe("err.endAfterStart");
  });

  it("leave needs a real date", () => {
    const r = parseForm(leaveSchema, fd({ leaveDate: "2026-02-30", reason: "x" }));
    expect(!r.success && r.state.fieldErrors?.leaveDate).toBe("err.date");
  });

  it("staff need a 4-digit PIN, managers an 8+ character password", () => {
    const base = { name: "A", phone: "9876500009", preferredLanguage: "mr" };
    const s = parseForm(userCreateSchema, fd({ ...base, role: "STAFF", secret: "12345" }));
    expect(!s.success && s.state.fieldErrors?.secret).toBe("err.pin");
    const a = parseForm(userCreateSchema, fd({ ...base, role: "ADMIN", secret: "short" }));
    expect(!a.success && a.state.fieldErrors?.secret).toBe("err.password");
    const ok = parseForm(userCreateSchema, fd({ ...base, role: "STAFF", secret: "4321" }));
    expect(ok.success).toBe(true);
    const phone = parseForm(userCreateSchema, fd({ ...base, phone: "12345", role: "STAFF", secret: "4321" }));
    expect(!phone.success && phone.state.fieldErrors?.phone).toBe("err.phone");
  });

  it("task validation supports arbitrary multilingual titles", async () => {
    const { taskSchema } = await import("@/lib/validation");
    const validEn = parseForm(
      taskSchema,
      fd({ titleEn: "Pick up medicine from pharmacy", assignedUserId: "u1", targetDate: "2026-11-30" })
    );
    expect(validEn.success).toBe(true);

    const validMr = parseForm(
      taskSchema,
      fd({ titleMr: "औषधालयातून औषध आणा", assignedUserId: "u1", targetDate: "2026-11-30" })
    );
    expect(validMr.success).toBe(true);

    const validHi = parseForm(
      taskSchema,
      fd({ titleHi: "दवा की दुकान से दवा लाएं", assignedUserId: "u1", targetDate: "2026-11-30" })
    );
    expect(validHi.success).toBe(true);

    const empty = parseForm(
      taskSchema,
      fd({ assignedUserId: "u1", targetDate: "2026-11-30" })
    );
    expect(empty.success).toBe(false);
  });
});
