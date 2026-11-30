# Kaa Motors — the car market that haggles with you

A working marketplace for the middleman model: dealers hand over the car, the
asking price, and a **private floor**. Buyers name a budget on the site, the
site negotiates on their behalf, and the dealer's phone number is only released
once both sides agree a price. Every agreed price creates a deal with the
commission already worked out.

The whole point is the floor. It is stored, never published, and the bargaining
engine is not allowed to go under it — which is why the price a buyer lands on is
better than what they would get walking into the yard, and why the dealer is
happy to pay for the introduction.

```
buyer names 240,000  →  site: "GHS 280,000 and he releases the papers"
buyer accepts        →  contact released, deal recorded, 5% commission booked
buyer pushes         →  site: 276,500 → 272,000 (the floor) → stops
```

## What is in here

| Route | What it does |
| --- | --- |
| `/` | The pitch: how it works, live stock, the numbers, dealer offer, objections answered |
| `/cars` | The lot, filterable by make, body and budget |
| `/cars/[slug]` | Full listing — photos, spec, condition notes, dealer (no phone yet) |
| `/cars/[slug]/bargain` | The bargaining room — the product |
| `/dealers` | Dealer pitch, terms, and a real application form |
| `/admin` | Operations: stock, buyer leads, deals and commission, dealers, applications |

## The bargaining engine

`lib/negotiate.ts` is pure, tested, and the only place a price decision is made.

- The dealer gives a **net floor**: the least he will take in his hand.
- The buyer-facing floor is `net / (1 − commission%)`, rounded **up**, so the
  commission can never eat into the dealer's number.
- The engine concedes `62% → 34% → 0%` of the gap between ask and floor. The
  third counter *is* the floor, and after that it stops.
- Offers below half of asking are refused without moving the number, but they
  still cost the buyer a round, so nobody can grind the site down.
- A buyer who offers at or above the ask is accepted at the ask — never more.
- Nothing below the floor is ever accepted, and the floor never reaches the
  browser: `toPublicListing()` strips it before render.

Run the tests with `npm test` (10 cases, including "a buyer cannot grind below
the floor").

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

Storage is a JSON file at `.data/db.json`, seeded with eight demo cars from
invented dealers on the first request. Delete the file to reset.

Admin is at `/admin`. The default password is `kaa-admin` — set `ADMIN_PASSWORD`
before anything public. Copy `.env.example` to `.env.local` to change it.

## Take it live

1. **Vercel** — import this repo as a Next.js project. It builds with no config.
2. **Supabase** — create a project, run `supabase/schema.sql` in the SQL editor.
3. Set these on the Vercel project (and in `.env.local` locally):

```
SUPABASE_URL=https://<project>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<service role key>
ADMIN_PASSWORD=<something long>
SESSION_SECRET=<long random string>
NEXT_PUBLIC_SITE_URL=https://your-domain
```

With those present, every read and write goes to Supabase. Without them, a
Vercel deployment runs in **demo mode**: seeded stock, in-memory leads that reset
when the function recycles. Local development always uses the JSON file.

> The service role key is server-only. Do not prefix it with `NEXT_PUBLIC_`.

## Where the money is configured

Each listing carries three numbers, set in `/admin/listings`:

- **Asking price** — public.
- **Dealer's lowest, net** — private, what he wants in hand.
- **Commission %** — yours, taken out of the agreed price.

The form shows the resulting buyer floor live. A floor at or above the asking
price automatically becomes "firm price" on the site, with no bargaining room.

Deals are created the moment a buyer accepts. `/admin/deals` moves them through
`agreed → sold → paid`, and shows commission owed versus collected.

## Placeholders to replace before you show it to a dealer

- `lib/brand.ts` — name, city, phone, WhatsApp, email. The mark in
  `components/Logo.tsx` is inline SVG.
- `data/seed.ts` — demo cars and dealers. Every phone number there is invented.
- `public/cars/*.jpg` — AI-generated photos standing in for real stock.

## Not built yet

- Photos uploaded from the admin (right now the form takes file paths or URLs).
- SMS/WhatsApp notifications to the dealer when a price is agreed.
- Buyer accounts, saved cars, and a hold/reservation deposit (Paystack or Hubtel
  would slot into the accepted-deal panel).
- Self-serve dealer accounts — the paid-listing tier described on `/dealers`.

`docs/` has the non-code pieces: the one-page dealer agreement and the first 30
days.
