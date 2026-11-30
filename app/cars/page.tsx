import type { Metadata } from "next";
import CarCard from "@/components/CarCard";
import ListingFilters from "@/components/ListingFilters";
import { listDealers, listListings, toPublicListing } from "@/lib/store";
import { cedi } from "@/lib/format";
import { brand } from "@/lib/brand";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Cars on the lot",
  description: "Verified used cars from dealers across Accra, with a negotiation built into the price.",
};

type SearchParams = Promise<{
  make?: string;
  body?: string;
  max?: string;
  sort?: string;
}>;

export default async function CarsPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const [listings, dealers] = await Promise.all([listListings(), listDealers()]);
  const dealerById = new Map(dealers.map((d) => [d.id, d]));

  const all = listings.map((l) => toPublicListing(l, dealerById.get(l.dealerId) ?? null));

  const makes = [...new Set(all.map((c) => c.make))].sort();
  const bodies = [...new Set(all.map((c) => c.bodyType))].sort();

  let cars = all.filter((c) => c.status === "available");
  if (sp.make) cars = cars.filter((c) => c.make === sp.make);
  if (sp.body) cars = cars.filter((c) => c.bodyType === sp.body);
  if (sp.max) cars = cars.filter((c) => c.askPrice <= Number(sp.max));

  const sort = sp.sort ?? "price-asc";
  cars = [...cars].sort((a, b) => {
    switch (sort) {
      case "price-desc":
        return b.askPrice - a.askPrice;
      case "year-desc":
        return b.year - a.year;
      case "mileage-asc":
        return a.mileageKm - b.mileageKm;
      default:
        return a.askPrice - b.askPrice;
    }
  });

  const cheapest = cars.length ? cars.reduce((a, b) => (a.askPrice < b.askPrice ? a : b)) : null;

  return (
    <div className="shell py-12">
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <p className="eyebrow">The lot · {cars.length} cars</p>
          <h1 className="mt-3 font-display text-[2.4rem] leading-none sm:text-[3rem]">
            Real stock from real yards
          </h1>
          <p className="mt-3 max-w-xl text-[0.92rem] leading-relaxed text-cream-2">
            Each price below is what the dealer is asking. Behind every one of them is a private
            number he will actually take — that is what the bargaining room works with.
          </p>
        </div>
        {cheapest && (
          <div className="rounded-xl border border-line bg-ink-2 px-4 py-3 text-right">
            <p className="text-[0.6rem] uppercase tracking-[0.14em] text-cream-3">Entry point</p>
            <p className="mt-1 text-[1.05rem] tabular-nums">{cedi(cheapest.askPrice)}</p>
          </div>
        )}
      </div>

      <div className="mt-8">
        <ListingFilters makes={makes} bodies={bodies} current={sp} />
      </div>

      {cars.length === 0 ? (
        <div className="mt-16 rounded-2xl border border-line bg-ink-2 p-10 text-center">
          <p className="font-display text-[1.6rem]">Nothing matches that, yet.</p>
          <p className="mx-auto mt-2 max-w-sm text-[0.88rem] text-cream-2">
            We add stock every week. Tell us what you are looking for and we will call you when it
            lands.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {cars.map((car) => (
            <CarCard key={car.id} car={car} />
          ))}
        </div>
      )}

      <div className="mt-14 flex flex-col items-start justify-between gap-4 rounded-2xl border border-line bg-ink-2 p-6 sm:flex-row sm:items-center">
        <div>
          <p className="font-display text-[1.35rem]">Looking for something specific?</p>
          <p className="mt-1 text-[0.85rem] text-cream-2">
            We source from 40+ yards around Accra. Tell us the car and the budget.
          </p>
        </div>
        <a
          href={`https://wa.me/${brand.whatsapp}?text=${encodeURIComponent("Hi Kaa, I'm looking for…")}`}
          target="_blank"
          rel="noreferrer"
          className="btn btn-primary"
        >
          Ask us to find it
        </a>
      </div>
    </div>
  );
}
