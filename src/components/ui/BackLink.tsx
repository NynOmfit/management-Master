import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="inline-flex min-h-11 items-center gap-2 rounded-lg pr-3 text-lg font-semibold text-forest hover:underline">
      <ArrowLeft size={22} aria-hidden /> {label}
    </Link>
  );
}
