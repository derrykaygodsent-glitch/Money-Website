import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { loginAction } from "../actions";
import { isAdmin } from "@/lib/auth";
import { Mark } from "@/components/Logo";

export const metadata: Metadata = { title: "Admin sign in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ e?: string }>;
}) {
  const { e } = await searchParams;
  if (await isAdmin()) redirect("/admin");

  return (
    <div className="flex min-h-[75vh] items-center justify-center px-5 py-16">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2.5">
          <Mark size={30} />
          <span className="text-[0.7rem] uppercase tracking-[0.2em] text-cream-3">
            Dealer admin
          </span>
        </div>
        <h1 className="mt-6 font-display text-[2.2rem] leading-tight">Sign in</h1>
        <p className="mt-2 text-[0.88rem] text-cream-2">
          This is where stock, floors, buyers and commission live.
        </p>

        <form action={loginAction} className="mt-7 space-y-4">
          <label className="block">
            <span className="eyebrow">Password</span>
            <input
              type="password"
              name="password"
              autoFocus
              className="input mt-2"
              placeholder="••••••••"
              required
            />
          </label>
          {e && <p className="text-[0.84rem] text-clay">That password is not right.</p>}
          <button type="submit" className="btn btn-primary w-full">
            Open the dashboard
          </button>
        </form>

        <p className="mt-5 text-[0.74rem] leading-relaxed text-cream-3">
          Default password is <code className="text-cream-2">kaa-admin</code>. Set{" "}
          <code className="text-cream-2">ADMIN_PASSWORD</code> before you go live.{" "}
          <Link href="/" className="link-underline">
            Back to the site
          </Link>
        </p>
      </div>
    </div>
  );
}
