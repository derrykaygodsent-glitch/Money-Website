"use server";

import { createApplication, newId } from "@/lib/store";
import { normalisePhone } from "@/lib/format";

export type ApplyResult = { ok: true } | { ok: false; error: string };

export async function applyToList(input: {
  dealerName: string;
  contactName: string;
  phone: string;
  area: string;
  stockCount: string;
  notes: string;
}): Promise<ApplyResult> {
  const dealerName = input.dealerName?.trim();
  const contactName = input.contactName?.trim();
  const phone = normalisePhone(input.phone ?? "");
  const area = input.area?.trim();
  const stock = Number(input.stockCount) || 0;

  if (!dealerName || dealerName.length < 2) return { ok: false, error: "What is the yard called?" };
  if (!contactName || contactName.length < 2) return { ok: false, error: "Who should we ask for?" };
  if (!phone) return { ok: false, error: "That phone number doesn't look right. Use 024 000 0000." };
  if (!area) return { ok: false, error: "Which area is the yard in?" };

  await createApplication({
    id: newId("app"),
    dealerName,
    contactName,
    phone,
    area,
    stockCount: stock,
    notes: (input.notes ?? "").slice(0, 1200),
    status: "new",
    createdAt: new Date().toISOString(),
  });

  return { ok: true };
}
