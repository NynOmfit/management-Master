import { describe, expect, it } from "vitest";
import { computeRemaining, formatINR, paiseToRupeeInput, rupeesToPaise, sumMoney } from "@/lib/money";

describe("money", () => {
  it("₹1,000 given, ₹850 spent → ₹150 remaining", () => {
    const r = computeRemaining(rupeesToPaise("1000")!, rupeesToPaise("850")!);
    expect(r).toEqual({ ok: true, remaining: 15000 });
    expect(formatINR(15000)).toBe("₹150");
  });

  it("rejects spent greater than given, negative spent and zero given", () => {
    expect(computeRemaining(100000, 100001)).toEqual({ ok: false, error: "spent_more_than_given" });
    expect(computeRemaining(100000, -1)).toEqual({ ok: false, error: "spent_negative" });
    expect(computeRemaining(0, 0)).toEqual({ ok: false, error: "given_invalid" });
  });

  it("parses what people type", () => {
    expect(rupeesToPaise("1,000")).toBe(100000);
    expect(rupeesToPaise("₹ 850.5")).toBe(85050);
    expect(rupeesToPaise("0")).toBe(0);
    for (const bad of ["", "abc", "-5", "1.234", "1e3", "12..3"]) expect(rupeesToPaise(bad)).toBeNull();
    expect(rupeesToPaise("99999999")).toBeNull(); // above the sanity limit
  });

  it("formats in Indian style", () => {
    expect(formatINR(100000)).toBe("₹1,000");
    expect(formatINR(1234567_00)).toBe("₹12,34,567");
    expect(formatINR(85050)).toBe("₹850.50");
    expect(paiseToRupeeInput(85050)).toBe("850.50");
    expect(paiseToRupeeInput(100000)).toBe("1000");
  });

  it("sums records", () => {
    expect(
      sumMoney([
        { amountGiven: 100000, amountSpent: 85000, remainingAmount: 15000 },
        { amountGiven: 100000, amountSpent: 80000, remainingAmount: 20000 },
      ]),
    ).toEqual({ given: 200000, spent: 165000, remaining: 35000 });
  });
});
