import "server-only";
import { getDealer, getLead, getListing } from "./store";
import { MAX_COUNTERS, MAX_ROUNDS } from "./negotiate";
import type { BargainView, Dealer, Lead, Listing } from "./types";

export function usedSoFar(lead: Lead): { counters: number; replies: number } {
  const kaa = lead.rounds.filter((r) => r.from === "kaa" && r.kind !== "accept");
  return {
    counters: kaa.filter((r) => r.kind === "counter").length,
    replies: kaa.length,
  };
}

export function roomLeft(lead: Lead): number {
  const used = usedSoFar(lead);
  return Math.max(0, Math.min(MAX_COUNTERS - used.counters, MAX_ROUNDS - used.replies));
}

export function standingOffer(lead: Lead): number | undefined {
  const last = [...lead.rounds].reverse().find((r) => r.from === "kaa");
  return last?.amount;
}

export function toView(lead: Lead, listing: Listing, dealer: Dealer | null): BargainView {
  const accepted = lead.status === "accepted";
  return {
    leadId: lead.id,
    listingId: listing.id,
    slug: listing.slug,
    askPrice: listing.askPrice,
    rounds: lead.rounds,
    status: lead.status,
    siteOffer: standingOffer(lead),
    countersLeft: roomLeft(lead),
    agreedPrice: lead.agreedPrice,
    dealer:
      accepted && dealer
        ? {
            name: dealer.name,
            phone: dealer.phone,
            area: dealer.area,
            whatsapp: dealer.whatsapp,
          }
        : undefined,
  };
}

/** Rebuild a bargaining session from the database. Used when a buyer reloads. */
export async function loadBargain(leadId: string): Promise<BargainView | null> {
  const lead = await getLead(leadId);
  if (!lead) return null;
  const listing = await getListing(lead.listingId);
  if (!listing) return null;
  const dealer = await getDealer(listing.dealerId);
  return toView(lead, listing, dealer);
}
