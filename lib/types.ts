export type Dealer = {
  id: string;
  name: string;
  phone: string;
  whatsapp?: string;
  area: string;
  verified: boolean;
  note?: string;
};

export type ListingStatus = "available" | "reserved" | "sold";

export type Listing = {
  id: string;
  slug: string;
  title: string;
  make: string;
  model: string;
  trim?: string;
  year: number;
  /** The price a buyer sees. */
  askPrice: number;
  /** What the dealer wants in hand after our commission. Never sent to a buyer. */
  dealerNetFloor: number;
  /** Our cut of the agreed price, in percent. */
  commissionPct: number;
  bodyType: string;
  transmission: "Automatic" | "Manual";
  fuel: string;
  mileageKm: number;
  condition: string;
  location: string;
  color: string;
  engine?: string;
  features: string[];
  description: string;
  images: string[];
  dealerId: string;
  status: ListingStatus;
  verified: boolean;
  createdAt: string;
};

/** A listing with every private number removed. This is what the browser gets. */
export type PublicListing = {
  id: string;
  slug: string;
  title: string;
  make: string;
  model: string;
  trim?: string;
  year: number;
  askPrice: number;
  bodyType: string;
  transmission: string;
  fuel: string;
  mileageKm: number;
  condition: string;
  location: string;
  color: string;
  engine?: string;
  features: string[];
  description: string;
  images: string[];
  dealerArea: string;
  dealerName: string;
  status: ListingStatus;
  verified: boolean;
  negotiable: boolean;
};

export type RoundKind = "offer" | "counter" | "lowball" | "accept" | "decline";

export type Round = {
  from: "buyer" | "kaa";
  amount: number;
  kind: RoundKind;
  /** What the platform actually said. Stored so a transcript survives a refresh. */
  text?: string;
  at: string;
};

export type LeadStatus = "negotiating" | "accepted" | "declined";

export type Lead = {
  id: string;
  listingId: string;
  buyerName: string;
  buyerPhone: string;
  /** The first number the buyer named. Useful pipeline data even when no deal lands. */
  openingBudget: number;
  rounds: Round[];
  status: LeadStatus;
  agreedPrice?: number;
  createdAt: string;
  updatedAt: string;
};

export type DealStatus = "agreed" | "sold" | "paid" | "cancelled";

export type Deal = {
  id: string;
  leadId: string;
  listingId: string;
  agreedPrice: number;
  commissionPct: number;
  commissionAmount: number;
  dealerNet: number;
  status: DealStatus;
  createdAt: string;
};

export type BargainDealer = {
  name: string;
  phone: string;
  area: string;
  whatsapp?: string;
};

/** Everything the bargaining room is allowed to know. Never carries the floor. */
export type BargainView = {
  leadId: string;
  listingId: string;
  slug: string;
  askPrice: number;
  rounds: Round[];
  status: LeadStatus;
  siteOffer?: number;
  countersLeft: number;
  agreedPrice?: number;
  dealer?: BargainDealer;
  message?: string;
};

export type BargainResult =
  | { ok: true; view: BargainView }
  | { ok: false; error: string };

export type ApplicationStatus = "new" | "contacted" | "onboarded" | "passed";

/** A dealer asking to list stock with us. */
export type Application = {
  id: string;
  dealerName: string;
  contactName: string;
  phone: string;
  area: string;
  stockCount: number;
  notes: string;
  status: ApplicationStatus;
  createdAt: string;
};

export type Db = {
  dealers: Dealer[];
  listings: Listing[];
  leads: Lead[];
  deals: Deal[];
};
