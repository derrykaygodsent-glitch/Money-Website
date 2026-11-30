/**
 * The bargaining engine.
 *
 * Two numbers drive every deal:
 *   ask   — what the buyer sees on the listing.
 *   floor — the lowest price the buyer can pay, which is the dealer's net
 *           minimum grossed up by our commission.
 *
 * The floor is never sent to the browser. The buyer only ever sees the numbers
 * the engine chooses to say out loud. The engine concedes on a fixed schedule
 * (62% → 34% → 0% of the gap above the floor), so it always ends on the floor
 * rather than dribbling past it, and it can never be ground down by spamming
 * low offers.
 */

export const MAX_COUNTERS = 3;
export const MAX_ROUNDS = 3;

/** Each counter is this fraction of the gap between ask and floor. */
const CONCESSION = [0.62, 0.34, 0];

export type OfferStatus = "accepted" | "countered" | "lowball" | "declined";

export type OfferResult = {
  status: OfferStatus;
  /** The price the buyer pays, when the offer is accepted. */
  price?: number;
  /** The number the platform is currently standing behind. */
  siteOffer?: number;
  /** How many more counters the platform is willing to make. */
  countersLeft: number;
  message: string;
};

export function roundMoney(n: number): number {
  if (n >= 100_000) return Math.round(n / 500) * 500;
  if (n >= 20_000) return Math.round(n / 100) * 100;
  return Math.round(n / 50) * 50;
}

/** Always rounds in the dealer's favour, so a floor can never land under his net. */
export function roundUpMoney(n: number): number {
  if (n >= 100_000) return Math.ceil(n / 500) * 500;
  if (n >= 20_000) return Math.ceil(n / 100) * 100;
  return Math.ceil(n / 50) * 50;
}

/**
 * The lowest price a buyer can pay, given what the dealer wants to keep and
 * the commission we take on top of the sale.
 */
export function buyerFloor(dealerNetFloor: number, commissionPct: number): number {
  const pct = Math.min(Math.max(commissionPct, 0), 40) / 100;
  return roundUpMoney(Math.ceil(dealerNetFloor / (1 - pct)));
}

export function hasRoomToBargain(ask: number, floor: number): boolean {
  return floor < ask * 0.985;
}

export function cedi(n: number): string {
  return "GHS " + Math.round(n).toLocaleString("en-GH");
}

/**
 * Respond to a buyer's offer.
 *
 * @param ask   the public asking price
 * @param floor the lowest price we can accept (private)
 * @param countersIssued how many counters the platform has already made
 * @param offer the buyer's latest number
 */
export function respond(
  ask: number,
  floor: number,
  used: { counters: number; replies: number },
  offer: number,
): OfferResult {
  const countersLeft = Math.max(0, MAX_COUNTERS - used.counters);
  const repliesLeft = Math.max(0, MAX_ROUNDS - used.replies);
  const clean = Math.round(offer);

  // Someone offering the full asking price gets the car, not a lecture.
  if (clean >= ask) {
    return {
      status: "accepted",
      price: ask,
      countersLeft,
      message: `GHS ${ask.toLocaleString("en-GH")} it is. That's the asking price, so the dealer has no reason to say no.`,
    };
  }

  if (clean >= floor) {
    return {
      status: "accepted",
      price: clean,
      countersLeft,
      message: `Deal. GHS ${clean.toLocaleString("en-GH")} and the car is yours to inspect.`,
    };
  }

  // Every reply costs the buyer a round, so lowballing cannot be used to grind
  // the platform down. Below half of asking is not a negotiation.
  if (clean < ask * 0.5) {
    if (repliesLeft <= 0) {
      return {
        status: "declined",
        siteOffer: floor,
        countersLeft: 0,
        message: `I've got nothing left to move. The dealer's number is GHS ${floor.toLocaleString("en-GH")}. Take it or leave it, honestly.`,
      };
    }
    const standing = Math.max(
      floor,
      roundMoney(floor + CONCESSION[Math.min(used.counters, CONCESSION.length - 1)] * (ask - floor)),
    );
    return {
      status: "lowball",
      siteOffer: standing,
      countersLeft: Math.max(0, countersLeft - 1),
      message: `GHS ${clean.toLocaleString("en-GH")} is less than half of what this car goes for. I can't take that to the dealer in good faith. My number is still GHS ${standing.toLocaleString("en-GH")}.`,
    };
  }

  if (countersLeft <= 0 || repliesLeft <= 0) {
    return {
      status: "declined",
      siteOffer: floor,
      countersLeft: 0,
      message: `I've already given you the dealer's last number: GHS ${floor.toLocaleString("en-GH")}. That's the bottom, not a starting point. If you can do it, say so and I'll release the contact.`,
    };
  }

  const index = Math.min(used.counters, CONCESSION.length - 1);
  const next = roundMoney(floor + CONCESSION[index] * (ask - floor));
  const siteOffer = Math.max(floor, Math.min(next, roundMoney(ask)));

  const scripts = [
    `That's low for this one. I've spoken to the dealer — GHS ${siteOffer.toLocaleString("en-GH")} and he'll release the papers. Can you meet it?`,
    `You're squeezing me. The best I can get you now is GHS ${siteOffer.toLocaleString("en-GH")}. That's the second cut, and there isn't a third one like it.`,
    `GHS ${siteOffer.toLocaleString("en-GH")}. Final. This is the dealer's bottom line and I don't go below it.`,
  ];

  return {
    status: "countered",
    siteOffer,
    countersLeft: countersLeft - 1,
    message: scripts[index],
  };
}

/** How far below asking the best possible deal sits, for trust-building copy. */
export function headroom(ask: number, floor: number): number {
  return Math.max(0, ask - floor);
}
