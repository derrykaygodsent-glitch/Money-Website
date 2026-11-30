import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { logoutAction } from "../actions";
import { isEphemeral, usingSupabase } from "@/lib/store";

const links = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/listings", label: "Listings" },
  { href: "/admin/leads", label: "Buyers" },
  { href: "/admin/deals", label: "Deals & commission" },
  { href: "/admin/dealers", label: "Dealers" },
  { href: "/admin/applications", label: "Applications" },
];

export default async function DashLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();

  return (
    <div className="shell py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
        <div>
          <p className="eyebrow">Kaa operations</p>
          <h1 className="mt-1 font-display text-[1.9rem] leading-none">The desk</h1>
        </div>
        <div className="flex items-center gap-2">
          <span className="chip !text-cream-3">
            {usingSupabase() ? "Supabase" : isEphemeral() ? "Demo mode" : "Local store"}
          </span>
          <Link href="/" className="btn btn-quiet !py-2 text-[0.78rem]">
            View site
          </Link>
          <form action={logoutAction}>
            <button type="submit" className="btn btn-ghost !py-2 text-[0.78rem]">
              Sign out
            </button>
          </form>
        </div>
      </div>

      <nav className="mt-5 flex flex-wrap gap-1.5">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="rounded-full border border-line px-3.5 py-2 text-[0.8rem] text-cream-2 transition-colors hover:border-line-strong hover:text-cream"
          >
            {link.label}
          </Link>
        ))}
      </nav>

      <div className="mt-8">{children}</div>
    </div>
  );
}
