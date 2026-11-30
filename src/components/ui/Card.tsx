import Link from "next/link";
import type { ReactNode } from "react";

/** A paper-like card. Optional heading with an icon and a link on the right. */
export function Card({
  title,
  icon,
  action,
  children,
  className = "",
  tone = "plain",
  id,
}: {
  title?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  children?: ReactNode;
  className?: string;
  tone?: "plain" | "highlight";
  id?: string;
}) {
  const toneClass = tone === "highlight" ? "border-terracotta/40 bg-[#FCF5EC]" : "border-sand bg-linen";
  return (
    <section id={id} className={`rounded-2xl border ${toneClass} p-4 shadow-card transition-all duration-200 hover:shadow-lift sm:p-5 animate-card ${className}`}>
      {(title || action) && (
        <header className="mb-3 flex items-center justify-between gap-3">
          {title && (
            <h2 className="flex items-center gap-2.5 text-xl sm:text-2xl">
              {icon && <span className="text-brass" aria-hidden>{icon}</span>}
              {title}
            </h2>
          )}
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

/** A small "see all →" style link for card headers. */
export function CardLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 items-center rounded-lg px-2 text-base font-semibold text-terracotta underline-offset-4 hover:underline"
    >
      {children} <span aria-hidden className="ml-1">→</span>
    </Link>
  );
}

export function PageTitle({ children, icon, action }: { children: ReactNode; icon?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <h1 className="flex items-center gap-3 text-3xl sm:text-4xl">
        {icon && <span className="text-brass" aria-hidden>{icon}</span>}
        {children}
      </h1>
      {action}
    </div>
  );
}

export function EmptyState({ children, icon }: { children: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-sand-deep bg-linen/60 px-6 py-10 text-center text-lg text-bark">
      <span aria-hidden className="text-brass-light">{icon ?? <Leaf />}</span>
      <p>{children}</p>
    </div>
  );
}

/** Line-art leaf used as a quiet ornament. */
export function Leaf({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <path d="M10 38C10 20 22 9 40 8c-1 18-12 30-30 30Z" />
      <path d="M10 38 30 18M18 30h8M22 26v-7" />
    </svg>
  );
}

/** Label + big number, for summaries. */
export function Stat({ label, value, tone = "walnut" }: { label: ReactNode; value: ReactNode; tone?: "walnut" | "forest" | "terracotta" | "olive" | "clay" | "rust" }) {
  const color = {
    walnut: "text-walnut",
    forest: "text-forest",
    terracotta: "text-terracotta",
    olive: "text-olive",
    clay: "text-clay",
    rust: "text-rust",
  }[tone];
  return (
    <div className="rounded-xl border border-sand bg-parchment/60 px-3 py-2.5">
      <div className="text-sm font-medium text-bark sm:text-base">{label}</div>
      <div className={`text-2xl font-bold tabular-nums ${color}`}>{value}</div>
    </div>
  );
}
