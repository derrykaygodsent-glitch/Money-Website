import Link from "next/link";
import Logo from "./Logo";
import { nav } from "@/lib/brand";

export default function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-ink/85 backdrop-blur-xl">
      <div className="shell flex h-[68px] items-center justify-between gap-6">
        <Logo />

        <nav className="hidden items-center gap-8 md:flex">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-[0.82rem] text-cream-2 transition-colors hover:text-cream"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/dealers" className="hidden text-[0.82rem] text-cream-2 hover:text-cream lg:block">
            List a car
          </Link>
          <Link href="/cars" className="btn btn-primary !px-4 !py-2.5 text-[0.82rem]">
            Bargain a car
          </Link>

          <details className="group relative md:hidden">
            <summary className="flex h-9 w-9 cursor-pointer list-none items-center justify-center rounded-full border border-line-strong text-cream-2 marker:hidden">
              <span className="sr-only">Menu</span>
              <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M1 4h14M1 8h14M1 12h14" stroke="currentColor" strokeWidth="1.4" />
              </svg>
            </summary>
            <div className="absolute right-0 top-11 w-52 overflow-hidden rounded-xl border border-line bg-ink-2 p-1.5 shadow-2xl">
              {nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="block rounded-lg px-3 py-2.5 text-sm text-cream-2 hover:bg-ink-3 hover:text-cream"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/admin"
                className="block rounded-lg px-3 py-2.5 text-sm text-cream-3 hover:bg-ink-3 hover:text-cream"
              >
                Admin
              </Link>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
