"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  deleteListing,
  getDeal,
  listApplications,
  newId,
  saveApplication,
  saveDeal,
  saveDealer,
  saveListing,
  getListing,
} from "@/lib/store";
import { checkPassword, endAdminSession, requireAdmin, startAdminSession } from "@/lib/auth";
import type { ApplicationStatus, DealStatus, Listing } from "@/lib/types";

export async function loginAction(formData: FormData) {
  const password = String(formData.get("password") ?? "");
  if (!checkPassword(password)) redirect("/admin/login?e=1");
  await startAdminSession();
  redirect("/admin");
}

export async function logoutAction() {
  await endAdminSession();
  redirect("/admin/login");
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function num(v: FormDataEntryValue | null, fallback = 0): number {
  const n = Number(String(v ?? "").replace(/[^\d.]/g, ""));
  return Number.isFinite(n) ? n : fallback;
}

export async function saveListingAction(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  const existing = id ? await getListing(id) : null;

  const title = String(formData.get("title") ?? "").trim();
  const make = String(formData.get("make") ?? "").trim();
  const model = String(formData.get("model") ?? "").trim();
  const year = num(formData.get("year"), new Date().getFullYear());
  const askPrice = num(formData.get("askPrice"));
  const dealerNetFloor = num(formData.get("dealerNetFloor"));
  const commissionPct = num(formData.get("commissionPct"), 4);

  if (!title || !make || !model || askPrice <= 0 || dealerNetFloor <= 0) {
    redirect(id ? `/admin/listings/${id}?e=1` : "/admin/listings/new?e=1");
  }

  const slug =
    existing?.slug ?? `${slugify(`${year} ${make} ${model} ${String(formData.get("trim") ?? "")}`)}`;

  const listing: Listing = {
    id: existing?.id ?? newId("lst"),
    slug,
    title,
    make,
    model,
    trim: String(formData.get("trim") ?? "").trim() || undefined,
    year,
    askPrice,
    dealerNetFloor,
    commissionPct,
    bodyType: String(formData.get("bodyType") ?? "Saloon"),
    transmission: String(formData.get("transmission") ?? "Automatic") === "Manual" ? "Manual" : "Automatic",
    fuel: String(formData.get("fuel") ?? "Petrol"),
    mileageKm: num(formData.get("mileageKm")),
    condition: String(formData.get("condition") ?? "Locally used"),
    location: String(formData.get("location") ?? "").trim(),
    color: String(formData.get("color") ?? "").trim(),
    engine: String(formData.get("engine") ?? "").trim() || undefined,
    features: String(formData.get("features") ?? "")
      .split("\n")
      .map((f) => f.trim())
      .filter(Boolean),
    description: String(formData.get("description") ?? "").trim(),
    images: String(formData.get("images") ?? "")
      .split("\n")
      .map((f) => f.trim())
      .filter(Boolean),
    dealerId: String(formData.get("dealerId") ?? ""),
    status: (String(formData.get("status") ?? "available") as Listing["status"]) ?? "available",
    verified: formData.get("verified") === "on",
    createdAt: existing?.createdAt ?? new Date().toISOString(),
  };

  await saveListing(listing);
  revalidatePath("/cars");
  revalidatePath("/");
  redirect("/admin/listings");
}

export async function deleteListingAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (id) await deleteListing(id);
  revalidatePath("/admin/listings");
  revalidatePath("/cars");
  redirect("/admin/listings");
}

export async function saveDealerAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  await saveDealer({
    id: id || newId("dlr"),
    name: String(formData.get("name") ?? "").trim(),
    phone: String(formData.get("phone") ?? "").replace(/[^\d+]/g, ""),
    whatsapp: String(formData.get("whatsapp") ?? "").replace(/[^\d]/g, "") || undefined,
    area: String(formData.get("area") ?? "").trim(),
    verified: formData.get("verified") === "on",
    note: String(formData.get("note") ?? "").trim() || undefined,
  });
  revalidatePath("/admin/dealers");
  redirect("/admin/dealers");
}

export async function setDealStatusAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "") as DealStatus;
  const deal = await getDeal(id);
  if (deal && status) {
    await saveDeal({ ...deal, status });
    revalidatePath("/admin/deals");
    revalidatePath("/admin");
  }
}

export async function setApplicationStatusAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "") as ApplicationStatus;
  const apps = await listApplications();
  const app = apps.find((a) => a.id === id);
  if (app && status) {
    await saveApplication({ ...app, status });
    revalidatePath("/admin/applications");
  }
}
