"use server";

import {
  createDeal,
  getDealer,
  getLead,
  getListing,
  getListingBySlug,
  newId,
  saveLead,
} from "@/lib/store";
import { toView, usedSoFar } from "@/lib/bargain";
import { buyerFloor, hasRoomToBargain, respond } from "@/lib/negotiate";
import { normalisePhone } from "@/lib/format";
import type { BargainResult, BargainView, Dealer, Lead, Listing } from "@/lib/types";

/**
 * Record the buyer's number, ask the engine what the house says, store both
 * sides of the exchange, and open a deal if the price landed.
 */
async function applyOffer(
  lead: Lead,
  listing: Listing,
  dealer: Dealer | null,
  offer: number,
): Promise<BargainView> {
  const floor = buyerFloor(listing.dealerNetFloor, listing.commissionPct);
  const now = new Date().toISOString();

  lead.rounds.push({ from: "buyer", amount: offer, kind: "offer", at: now });

  const result = respond(listing.askPrice, floor, usedSoFar(lead), offer);

  if (result.siteOffer) {
    lead.rounds.push({
      from: "kaa",
      amount: result.siteOffer,
      kind:
        result.status === "countered"
          ? "counter"
          : result.status === "lowball"
            ? "lowball"
            : "decline",
      text: result.message,
      at: now,
    });
  }

  if (result.status === "accepted" && result.price) {
    lead.status = "accepted";
    lead.agreedPrice = result.price;
    lead.rounds.push({
      from: "kaa",
      amount: result.price,
      kind: "accept",
      text: result.message,
      at: now,
    });

    const commissionPct = listing.commissionPct;
    const commissionAmount = Math.round((result.price * commissionPct) / 100);
    await createDeal({
      id: newId("deal"),
      leadId: lead.id,
      listingId: listing.id,
      agreedPrice: result.price,
      commissionPct,
      commissionAmount,
      dealerNet: result.price - commissionAmount,
      status: "agreed",
      createdAt: now,
    });
  }

  if (result.status === "declined") {
    lead.status = "declined";
  }

  lead.updatedAt = now;
  await saveLead(lead);

  return { ...toView(lead, listing, dealer), message: result.message };
}

export async function beginBargain(input: {
  slug: string;
  name: string;
  phone: string;
  offer: number;
}): Promise<BargainResult> {
  const name = input.name?.trim();
  const phone = normalisePhone(input.phone ?? "");
  const offer = Math.round(Number(input.offer));

  if (!name || name.length < 2) return { ok: false, error: "What should the dealer call you?" };
  if (!phone)
    return { ok: false, error: "That phone number doesn't look right. Use 024 000 0000 or +233." };
  if (!Number.isFinite(offer) || offer < 5_000)
    return { ok: false, error: "Give the site a real number to work with." };

  const listing = await getListingBySlug(input.slug);
  if (!listing) return { ok: false, error: "That car is no longer listed." };
  if (listing.status !== "available")
    return { ok: false, error: "This car is already spoken for." };

  const floor = buyerFloor(listing.dealerNetFloor, listing.commissionPct);
  if (!hasRoomToBargain(listing.askPrice, floor))
    return { ok: false, error: "This dealer is firm on this one — there's nothing to bargain." };
  if (offer > listing.askPrice * 3)
    return { ok: false, error: "That budget doesn't match this car. Try a realistic number." };

  const dealer = await getDealer(listing.dealerId);
  const now = new Date().toISOString();
  const lead: Lead = {
    id: newId("lead"),
    listingId: listing.id,
    buyerName: name,
    buyerPhone: phone,
    openingBudget: offer,
    rounds: [],
    status: "negotiating",
    createdAt: now,
    updatedAt: now,
  };

  const view = await applyOffer(lead, listing, dealer, offer);
  return { ok: true, view };
}

export async function counterOffer(input: {
  leadId: string;
  offer: number;
}): Promise<BargainResult> {
  const lead = await getLead(input.leadId);
  if (!lead) return { ok: false, error: "This bargain session has expired. Start again." };

  const listing = await getListing(lead.listingId);
  if (!listing) return { ok: false, error: "That car is no longer listed." };

  if (lead.status === "accepted") {
    const dealer = await getDealer(listing.dealerId);
    return { ok: true, view: toView(lead, listing, dealer) };
  }

  const offer = Math.round(Number(input.offer));
  if (!Number.isFinite(offer) || offer < 5_000)
    return { ok: false, error: "Enter a number." };

  // A declined lead can still be revived by accepting the number on the table.
  if (lead.status === "declined") {
    const floor = buyerFloor(listing.dealerNetFloor, listing.commissionPct);
    if (offer < floor)
      return {
        ok: false,
        error: `The dealer's last number is GHS ${floor.toLocaleString("en-GH")}. Anything below that ends the conversation.`,
      };
    lead.status = "negotiating";
  }

  const dealer = await getDealer(listing.dealerId);
  const view = await applyOffer(lead, listing, dealer, offer);
  return { ok: true, view };
}
