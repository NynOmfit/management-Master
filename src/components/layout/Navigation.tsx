"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export type NavItem = { href: string; label: string; icon: ReactNode; exact?: boolean; match?: string[] };

function isActive(pathname: string, item: NavItem) {
  const paths = [item.href, ...(item.match ?? [])];
  if (item.exact) return paths.includes(pathname);
  return paths.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

/** Fixed bottom bar for phones: icon + word on every tab, big touch areas. */
export function BottomNavigation({ items, label, className = "" }: { items: NavItem[]; label: string; className?: string }) {
  const pathname = usePathname();
  return (
    <nav
      aria-label={label}
      className={`fixed inset-x-0 bottom-0 z-30 border-t border-sand-deep bg-linen/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_12px_rgba(59,47,42,0.08)] backdrop-blur ${className}`}
    >
      <ul className="mx-auto flex max-w-2xl">
        {items.map((item) => {
          const active = isActive(pathname, item);
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-[4.25rem] flex-col items-center justify-center gap-0.5 px-1 text-[0.95rem] font-semibold leading-tight active:scale-95 transition-all duration-150 ${
                  active ? "text-forest" : "text-bark hover:text-walnut"
                }`}
              >
                <span
                  aria-hidden
                  className={`flex h-8 w-14 items-center justify-center rounded-full transition-all duration-200 ${
                    active ? "bg-forest-tint scale-105" : ""
                  }`}
                >
                  {item.icon}
                </span>
                <span className="max-w-full truncate">{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Left menu for the manager on tablet / desktop. */
export function SideNavigation({ items, label, footer }: { items: NavItem[]; label: string; footer?: ReactNode }) {
  const pathname = usePathname();
  return (
    <nav aria-label={label} className="flex h-full flex-col">
      <ul className="space-y-1">
        {items.map((item) => {
          const active = isActive(pathname, item);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-12 items-center gap-3 rounded-xl px-4 text-lg font-semibold transition-colors ${
                  active ? "bg-linen text-forest shadow-card" : "text-linen/90 hover:bg-forest-dark"
                }`}
              >
                <span aria-hidden>{item.icon}</span>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
      {footer && <div className="mt-auto pt-6">{footer}</div>}
    </nav>
  );
}
