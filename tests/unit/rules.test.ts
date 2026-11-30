import { describe, expect, it } from "vitest";
import { addDays, daysBetween, isValidDateString, isValidTimeString, monthBounds, nowTimeIST, todayIST } from "@/lib/dates";
import { isValidPhone, minutesBetween, normalizePhone, targetState } from "@/lib/rules";

describe("dates (IST)", () => {
  it("uses Indian time for 'today'", () => {
    // 20:00 UTC on 27 Nov = 01:30 IST on 28 Nov
    expect(todayIST(new Date("2026-11-27T20:00:00Z"))).toBe("2026-11-28");
    expect(nowTimeIST(new Date("2026-11-27T20:00:00Z"))).toBe("01:30");
  });
  it("validates dates and times", () => {
    expect(isValidDateString("2026-02-29")).toBe(false);
    expect(isValidDateString("2028-02-29")).toBe(true);
    expect(isValidDateString("28-11-2026")).toBe(false);
    expect(isValidTimeString("23:59")).toBe(true);
    expect(isValidTimeString("24:00")).toBe(false);
  });
  it("does date arithmetic", () => {
    expect(addDays("2026-11-30", 1)).toBe("2026-12-01");
    expect(daysBetween("2026-11-26", "2026-11-28")).toBe(2);
    expect(monthBounds("2026-02-10")).toEqual({ start: "2026-02-01", end: "2026-02-28" });
  });
});

describe("rules", () => {
  it("overtime minutes", () => {
    expect(minutesBetween("18:00", "21:30")).toBe(210);
    expect(minutesBetween("21:00", "18:00")).toBeNull();
    expect(minutesBetween("18:00", "18:00")).toBeNull();
  });
  it("target date states", () => {
    const today = "2026-11-26";
    expect(targetState("2026-11-26", today, "PENDING")).toBe("today");
    expect(targetState("2026-11-28", today, "PENDING")).toBe("near");
    expect(targetState("2026-11-30", today, "PENDING")).toBe("later");
    expect(targetState("2026-11-25", today, "IN_PROGRESS")).toBe("passed");
    expect(targetState("2026-11-25", today, "COMPLETED")).toBe("done");
  });
  it("phone numbers", () => {
    expect(normalizePhone("+91 98765 00001")).toBe("9876500001");
    expect(isValidPhone("9876500001")).toBe(true);
    expect(isValidPhone("1234567890")).toBe(false);
    expect(isValidPhone("98765")).toBe(false);
  });
});
