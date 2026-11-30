import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { seedDealers, seedListings } from "@/data/seed";
import { buyerFloor, hasRoomToBargain } from "./negotiate";
import type {
  Application,
  Deal,
  Dealer,
  Lead,
  Listing,
  PublicListing,
} from "./types";

/**
 * Storage is deliberately boring: a set of documents, addressed by kind and id.
 * In development (and in the sandbox preview) that is one JSON file on disk.
 * In production it is a single Postgres table behind Supabase's REST API, which
 * keeps the app deployable on Vercel where the filesystem is read-only.
 */

type Kind = "dealer" | "listing" | "lead" | "deal" | "application";

interface DocStore {
  all<T>(kind: Kind): Promise<T[]>;
  get<T>(kind: Kind, id: string): Promise<T | null>;
  put<T>(kind: Kind, id: string, doc: T): Promise<void>;
  remove(kind: Kind, id: string): Promise<void>;
}

const DATA_DIR = process.env.KAA_DATA_DIR || path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "db.json");

type FileShape = Record<Kind, Record<string, unknown>>;

let queue: Promise<unknown> = Promise.resolve();

function serialise<T>(work: () => Promise<T>): Promise<T> {
  const run = queue.then(work, work);
  queue = run.catch(() => undefined);
  return run;
}

async function readFileDb(): Promise<FileShape> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<FileShape>;
    return {
      dealer: parsed.dealer ?? {},
      listing: parsed.listing ?? {},
      lead: parsed.lead ?? {},
      deal: parsed.deal ?? {},
      application: parsed.application ?? {},
    };
  } catch {
    const fresh: FileShape = {
      dealer: Object.fromEntries(seedDealers.map((d) => [d.id, d])),
      listing: Object.fromEntries(seedListings.map((l) => [l.id, l])),
      lead: {},
      deal: {},
      application: {},
    };
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DATA_FILE, JSON.stringify(fresh, null, 2), "utf8");
    return fresh;
  }
}

async function writeFileDb(data: FileShape): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), "utf8");
}

const fileStore: DocStore = {
  all: (kind) => readFileDb().then((db) => Object.values(db[kind]) as never),
  get: (kind, id) =>
    readFileDb().then((db) => (db[kind][id] as never) ?? null),
  put: (kind, id, doc) =>
    serialise(async () => {
      const db = await readFileDb();
      db[kind][id] = doc;
      await writeFileDb(db);
    }),
  remove: (kind, id) =>
    serialise(async () => {
      const db = await readFileDb();
      delete db[kind][id];
      await writeFileDb(db);
    }),
};

/* ------------------------------------------------------------------ */
/* Supabase backend                                                    */
/* ------------------------------------------------------------------ */

function supabaseConfig() {
  const url = process.env.SUPABASE_URL?.trim().replace(/\/$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;
  return { url, key };
}

function supabaseHeaders(key: string, extra: Record<string, string> = {}) {
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
    ...extra,
  };
}

const supabaseStore: DocStore = {
  async all<T>(kind: Kind) {
    const cfg = supabaseConfig();
    if (!cfg) return [];
    const res = await fetch(
      `${cfg.url}/rest/v1/kaa_documents?kind=eq.${kind}&select=payload`,
      { headers: supabaseHeaders(cfg.key), cache: "no-store" },
    );
    if (!res.ok) throw new Error(`Supabase read failed: ${res.status} ${await res.text()}`);
    const rows = (await res.json()) as { payload: T }[];
    return rows.map((r) => r.payload);
  },
  async get<T>(kind: Kind, id: string) {
    const cfg = supabaseConfig();
    if (!cfg) return null;
    const res = await fetch(
      `${cfg.url}/rest/v1/kaa_documents?id=eq.${encodeURIComponent(id)}&select=payload&limit=1`,
      { headers: supabaseHeaders(cfg.key), cache: "no-store" },
    );
    if (!res.ok) throw new Error(`Supabase read failed: ${res.status}`);
    const rows = (await res.json()) as { payload: T }[];
    return rows[0]?.payload ?? null;
  },
  async put<T>(kind: Kind, id: string, doc: T) {
    const cfg = supabaseConfig();
    if (!cfg) throw new Error("Supabase is not configured");
    const res = await fetch(`${cfg.url}/rest/v1/kaa_documents`, {
      method: "POST",
      headers: supabaseHeaders(cfg.key, {
        Prefer: "resolution=merge-duplicates,return=minimal",
      }),
      body: JSON.stringify([
        { id, kind, payload: doc, updated_at: new Date().toISOString() },
      ]),
    });
    if (!res.ok) throw new Error(`Supabase write failed: ${res.status} ${await res.text()}`);
  },
  async remove(kind: Kind, id: string) {
    const cfg = supabaseConfig();
    if (!cfg) return;
    await fetch(
      `${cfg.url}/rest/v1/kaa_documents?id=eq.${encodeURIComponent(id)}&kind=eq.${kind}`,
      { method: "DELETE", headers: supabaseHeaders(cfg.key) },
    );
  },
};

export function usingSupabase(): boolean {
  return supabaseConfig() !== null;
}

/**
 * On a read-only host (Vercel without Supabase configured) the file store would
 * throw on the first write. Fall back to an in-memory copy so a demo deployment
 * still works, with a clear note in the admin.
 */
const memory: FileShape = {
  dealer: Object.fromEntries(seedDealers.map((d) => [d.id, d])),
  listing: Object.fromEntries(seedListings.map((l) => [l.id, l])),
  lead: {},
  deal: {},
  application: {},
};

const memoryStore: DocStore = {
  all: async (kind) => Object.values(memory[kind]) as never,
  get: async (kind, id) => (memory[kind][id] as never) ?? null,
  put: async (kind, id, doc) => {
    memory[kind][id] = doc as unknown;
  },
  remove: async (kind, id) => {
    delete memory[kind][id];
  },
};

export function isEphemeral(): boolean {
  return !usingSupabase() && Boolean(process.env.VERCEL);
}

function store(): DocStore {
  if (usingSupabase()) return supabaseStore;
  if (isEphemeral()) return memoryStore;
  return fileStore;
}

/* ------------------------------------------------------------------ */
/* Listings                                                            */
/* ------------------------------------------------------------------ */

export async function listListings(): Promise<Listing[]> {
  const listings = await store().all<Listing>("listing");
  return listings.sort((a, b) => a.askPrice - b.askPrice);
}

export async function getListing(id: string): Promise<Listing | null> {
  return store().get<Listing>("listing", id);
}

export async function getListingBySlug(slug: string): Promise<Listing | null> {
  const listings = await store().all<Listing>("listing");
  return listings.find((l) => l.slug === slug) ?? null;
}

export async function saveListing(listing: Listing): Promise<void> {
  await store().put("listing", listing.id, listing);
}

export async function deleteListing(id: string): Promise<void> {
  await store().remove("listing", id);
}

export async function listDealers(): Promise<Dealer[]> {
  return store().all<Dealer>("dealer");
}

export async function getDealer(id: string): Promise<Dealer | null> {
  return store().get<Dealer>("dealer", id);
}

export async function saveDealer(dealer: Dealer): Promise<void> {
  await store().put("dealer", dealer.id, dealer);
}

/* ------------------------------------------------------------------ */
/* Leads and deals                                                     */
/* ------------------------------------------------------------------ */

export async function createLead(lead: Lead): Promise<Lead> {
  await store().put("lead", lead.id, lead);
  return lead;
}

export async function getLead(id: string): Promise<Lead | null> {
  return store().get<Lead>("lead", id);
}

export async function saveLead(lead: Lead): Promise<void> {
  await store().put("lead", lead.id, lead);
}

export async function listLeads(): Promise<Lead[]> {
  const leads = await store().all<Lead>("lead");
  return leads.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function createDeal(deal: Deal): Promise<void> {
  await store().put("deal", deal.id, deal);
}

export async function saveDeal(deal: Deal): Promise<void> {
  await store().put("deal", deal.id, deal);
}

export async function getDeal(id: string): Promise<Deal | null> {
  return store().get<Deal>("deal", id);
}

export async function listDeals(): Promise<Deal[]> {
  const deals = await store().all<Deal>("deal");
  return deals.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createApplication(application: Application): Promise<void> {
  await store().put("application", application.id, application);
}

export async function listApplications(): Promise<Application[]> {
  const rows = await store().all<Application>("application");
  return rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function saveApplication(application: Application): Promise<void> {
  await store().put("application", application.id, application);
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

export function newId(prefix: string): string {
  return `${prefix}_${crypto.randomUUID().replace(/-/g, "").slice(0, 10)}`;
}

/**
 * Strip every private number before anything reaches the browser. The floor
 * and the commission never leave the server.
 */
export function toPublicListing(listing: Listing, dealer: Dealer | null): PublicListing {
  const floor = buyerFloor(listing.dealerNetFloor, listing.commissionPct);
  return {
    id: listing.id,
    slug: listing.slug,
    title: listing.title,
    make: listing.make,
    model: listing.model,
    trim: listing.trim,
    year: listing.year,
    askPrice: listing.askPrice,
    bodyType: listing.bodyType,
    transmission: listing.transmission,
    fuel: listing.fuel,
    mileageKm: listing.mileageKm,
    condition: listing.condition,
    location: listing.location,
    color: listing.color,
    engine: listing.engine,
    features: listing.features,
    description: listing.description,
    images: listing.images,
    dealerArea: dealer?.area ?? listing.location,
    dealerName: dealer?.name ?? "Verified dealer",
    status: listing.status,
    verified: listing.verified,
    negotiable: hasRoomToBargain(listing.askPrice, floor),
  };
}
