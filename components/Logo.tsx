import Link from "next/link";
import { brand } from "@/lib/brand";

export function Mark({ size = 34 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="40" height="40" rx="11" fill="#D8A757" />
      <path
        d="M14 10v20M14 21.5l8.5-11.5M15.4 20.2 24 30"
        stroke="#0A0C0B"
        strokeWidth="3.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="27.4" cy="12.6" r="2.1" fill="#0A0C0B" />
    </svg>
  );
}

export default function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="group flex items-center gap-2.5" aria-label={`${brand.name} home`}>
      <Mark />
      <span className="flex items-baseline gap-2">
        <span className="font-display text-[1.55rem] leading-none tracking-tight">
          {brand.name.toLowerCase()}
        </span>
        {!compact && (
          <span className="hidden text-[0.62rem] uppercase tracking-[0.22em] text-cream-3 sm:block">
            motors
          </span>
        )}
      </span>
    </Link>
  );
}
