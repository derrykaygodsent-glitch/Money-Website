import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "kaa_admin";

function secret(): string {
  return (
    process.env.SESSION_SECRET ||
    process.env.ADMIN_PASSWORD ||
    "kaa-dev-secret-change-me"
  );
}

function adminPassword(): string {
  return process.env.ADMIN_PASSWORD || "kaa-admin";
}

export function checkPassword(input: string): boolean {
  const expected = Buffer.from(adminPassword());
  const given = Buffer.from(input.trim());
  if (expected.length !== given.length) return false;
  return timingSafeEqual(expected, given);
}

function sign(exp: number): string {
  return createHmac("sha256", secret()).update(`admin:${exp}`).digest("hex");
}

export async function startAdminSession(): Promise<void> {
  const exp = Date.now() + 1000 * 60 * 60 * 12;
  const jar = await cookies();
  jar.set(COOKIE, `${exp}.${sign(exp)}`, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 12,
    secure: process.env.NODE_ENV === "production",
  });
}

export async function endAdminSession(): Promise<void> {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export async function isAdmin(): Promise<boolean> {
  const jar = await cookies();
  const raw = jar.get(COOKIE)?.value;
  if (!raw) return false;
  const [expRaw, sig] = raw.split(".");
  const exp = Number(expRaw);
  if (!Number.isFinite(exp) || exp < Date.now()) return false;
  const expected = sign(exp);
  if (!sig || sig.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
}

export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) {
    const { redirect } = await import("next/navigation");
    redirect("/admin/login");
  }
}
