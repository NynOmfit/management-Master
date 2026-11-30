// Money helpers. All amounts are integers in paise (₹1 = 100 paise).

export const MAX_AMOUNT_PAISE = 100_000_000; // ₹10,00,000 — a sanity limit for household cash

/**
 * Parse what a person typed ("1000", "1,000", "₹ 850.50") into paise.
 * Returns null for anything that is not a valid non-negative amount with at most 2 decimals.
 */
export function rupeesToPaise(input: string): number | null {
  const cleaned = input.replace(/[₹,\s]/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  const [whole, fraction = ""] = cleaned.split(".");
  const paise = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  if (!Number.isSafeInteger(paise) || paise > MAX_AMOUNT_PAISE) return null;
  return paise;
}

/** Paise → editable rupee text, e.g. 85050 → "850.50", 100000 → "1000". */
export function paiseToRupeeInput(paise: number): string {
  return paise % 100 === 0 ? String(paise / 100) : (paise / 100).toFixed(2);
}

/** Paise → "₹1,000" or "₹1,00,850.50" (Indian grouping). */
export function formatINR(paise: number): string {
  const hasFraction = paise % 100 !== 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(paise / 100);
}

export type BalanceError = "given_invalid" | "spent_negative" | "spent_more_than_given";

/** remainingAmount = amountGiven − amountSpent, with the Phase 1 safety rules. */
export function computeRemaining(
  amountGiven: number,
  amountSpent: number,
): { ok: true; remaining: number } | { ok: false; error: BalanceError } {
  if (!Number.isInteger(amountGiven) || amountGiven <= 0) return { ok: false, error: "given_invalid" };
  if (!Number.isInteger(amountSpent) || amountSpent < 0) return { ok: false, error: "spent_negative" };
  if (amountSpent > amountGiven) return { ok: false, error: "spent_more_than_given" };
  return { ok: true, remaining: amountGiven - amountSpent };
}

export type MoneyTotals = { given: number; spent: number; remaining: number };

export function sumMoney(rows: { amountGiven: number; amountSpent: number; remainingAmount: number }[]): MoneyTotals {
  return rows.reduce(
    (acc, r) => ({
      given: acc.given + r.amountGiven,
      spent: acc.spent + r.amountSpent,
      remaining: acc.remaining + r.remainingAmount,
    }),
    { given: 0, spent: 0, remaining: 0 },
  );
}
