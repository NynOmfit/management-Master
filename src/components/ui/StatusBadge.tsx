import { Check, CircleDashed, Clock, Hourglass, Loader, X } from "lucide-react";
import type { ReactNode } from "react";

export type BadgeTone = "pending" | "progress" | "done" | "near" | "rejected" | "neutral";

const TONES: Record<BadgeTone, { cls: string; icon: ReactNode }> = {
  pending: { cls: "bg-clay-tint text-clay border-clay/30", icon: <Hourglass size={16} /> },
  progress: { cls: "bg-olive-tint text-olive border-olive/30", icon: <Loader size={16} /> },
  done: { cls: "bg-forest-tint text-forest border-forest/30", icon: <Check size={16} strokeWidth={2.5} /> },
  near: { cls: "bg-terracotta-tint text-terracotta-dark border-terracotta/30", icon: <Clock size={16} /> },
  rejected: { cls: "bg-rust-tint text-rust border-rust/30", icon: <X size={16} strokeWidth={2.5} /> },
  neutral: { cls: "bg-sand/50 text-bark border-sand-deep", icon: <CircleDashed size={16} /> },
};

/** A rounded "stamp" showing a status with an icon AND words (never colour alone). */
export function StatusBadge({ tone, children, className = "" }: { tone: BadgeTone; children: ReactNode; className?: string }) {
  const { cls, icon } = TONES[tone];
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 text-sm font-semibold ${cls} ${className}`}>
      <span aria-hidden>{icon}</span>
      {children}
    </span>
  );
}

export const taskTone = (s: "PENDING" | "IN_PROGRESS" | "COMPLETED"): BadgeTone =>
  s === "COMPLETED" ? "done" : s === "IN_PROGRESS" ? "progress" : "pending";

export const leaveTone = (s: "PENDING" | "APPROVED" | "REJECTED"): BadgeTone =>
  s === "APPROVED" ? "done" : s === "REJECTED" ? "rejected" : "pending";
