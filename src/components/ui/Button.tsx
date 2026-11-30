import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "accent" | "secondary" | "ghost" | "danger";
type Size = "md" | "lg" | "xl";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-forest text-linen hover:bg-forest-dark shadow-card",
  accent: "bg-terracotta text-linen hover:bg-terracotta-dark shadow-card",
  secondary: "border-2 border-forest/70 bg-linen text-forest hover:bg-forest-tint",
  ghost: "text-forest hover:bg-forest-tint",
  danger: "border-2 border-rust/70 bg-linen text-rust hover:bg-rust-tint",
};

const SIZES: Record<Size, string> = {
  md: "min-h-11 px-4 py-2 text-base gap-2 rounded-xl",
  lg: "min-h-14 px-5 py-3 text-lg gap-2.5 rounded-xl",
  xl: "min-h-20 px-6 py-4 text-2xl gap-3 rounded-2xl",
};

export function buttonClass(variant: Variant = "primary", size: Size = "lg", extra = "") {
  return [
    "inline-flex items-center justify-center font-semibold transition-all duration-150 ease-out",
    "hover:-translate-y-0.5 hover:shadow-lift active:scale-[0.98] active:translate-y-0 motion-reduce:transform-none",
    "disabled:cursor-not-allowed disabled:opacity-60 select-none",
    VARIANTS[variant],
    SIZES[size],
    extra,
  ].join(" ");
}

type Common = { variant?: Variant; size?: Size; icon?: ReactNode; full?: boolean; children: ReactNode };

export function Button({
  variant,
  size,
  icon,
  full,
  className = "",
  children,
  ...rest
}: Common & ComponentProps<"button">) {
  return (
    <button className={buttonClass(variant, size, `${full ? "w-full" : ""} ${className}`)} {...rest}>
      {icon}
      <span>{children}</span>
    </button>
  );
}

export function ButtonLink({
  variant,
  size,
  icon,
  full,
  className = "",
  children,
  ...rest
}: Common & ComponentProps<typeof Link>) {
  return (
    <Link className={buttonClass(variant, size, `${full ? "w-full" : ""} ${className}`)} {...rest}>
      {icon}
      <span>{children}</span>
    </Link>
  );
}
