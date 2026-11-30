import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CarCard from "@/components/CarCard";
import { getDealer, getListingBySlug, listDealers, listListings, toPublicListing } from "@/lib/store";
import { cedi, km, whatsappLink } from "@/lib/format";
import { brand } from "@/lib/brand";

export const dynamic = "force-dynamic";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const listing = await getListingBySlug(slug);
  if (!listing) return { title: "Car not found" };
  return {
    title: `${listing.year} ${listing.title}`,
    description: `${listing.year} ${listing.title} · ${km(listing.mileageKm)} · ${listing.location}. Asking ${cedi(listing.askPrice)}. Bargain the price on Kaa.`,
  };
}

export default async function CarPage({ params }: { params: Params }) {
  const { slug } = await params;
  const listing = await getListingBySlug(slug);
  if (!listing) notFound();

  const [dealer, listings, dealers] = await Promise.all([
    getDealer(listing.dealerId),
    listListings(),
    listDealers(),
  ]);
  const dealerById = new Map(dealers.map((d) => [d.id, d]));
  const car = toPublicListing(listing, dealer);

  const similar = listings
    .filter((l) => l.id !== listing.id && l.status === "available")
    .map((l) => toPublicListing(l, dealerById.get(l.dealerId) ?? null))
    .sort((a, b) => Math.abs(a.askPrice - car.askPrice) - Math.abs(b.askPrice - car.askPrice))
    .slice(0, 3);

  const specs: [string, string][] = [
    ["Year", String(car.year)],
    ["Mileage", km(car.mileageKm)],
    ["Transmission", car.transmission],
    ["Fuel", car.fuel],
    ["Engine", car.engine ?? "—"],
    ["Body", car.bodyType],
    ["Colour", car.color],
    ["Condition", car.condition],
    ["Location", car.location],
    ["Dealer", car.dealerName],
  ];

  return (
    <div className="shell py-8">
      <nav className="flex items-center gap-2 text-[0.75rem] text-cream-3">
        <Link href="/cars" className="hover:text-cream">
          Cars
        </Link>
        <span>/</span>
        <span className="text-cream-2">
          {car.year} {car.make} {car.model}
        </span>
      </nav>

      <div className="mt-5 grid gap-8 lg:grid-cols-[1.45fr_1fr] lg:items-start">
        {/* gallery */}
        <div>
          <div className="overflow-hidden rounded-2xl border border-line bg-ink-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={car.images[0]}
              alt={`${car.year} ${car.title}`}
              className="aspect-[16/11] w-full object-cover"
            />
          </div>
          {car.images.length > 1 && (
            <div className="mt-3 grid grid-cols-4 gap-3">
              {car.images.slice(1).map((src) => (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  key={src}
                  src={src}
                  alt=""
                  className="aspect-[4/3] w-full rounded-lg border border-line object-cover"
                />
              ))}
            </div>
          )}

          <div className="mt-8">
            <p className="text-[0.68rem] uppercase tracking-[0.16em] text-cream-3">
              {car.condition} · {car.location}
            </p>
            <h1 className="mt-2 font-display text-[2.3rem] leading-[1.02] sm:text-[2.9rem]">
              {car.year} {car.make} {car.model} {car.trim ?? ""}
            </h1>

            <div className="mt-4 flex flex-wrap gap-2">
              {[`${km(car.mileageKm)}`, car.transmission, car.fuel, car.bodyType].map((t) => (
                <span key={t} className="chip !normal-case !tracking-normal">
                  {t}
                </span>
              ))}
            </div>

            <p className="mt-6 max-w-2xl text-[0.95rem] leading-relaxed text-cream-2">
              {car.description}
            </p>
          </div>

          <section className="mt-10">
            <h2 className="font-display text-[1.5rem]">The details</h2>
            <dl className="mt-4 grid grid-cols-2 gap-x-8 border-t border-line sm:grid-cols-3">
              {specs.map(([k, v]) => (
                <div key={k} className="border-b border-line py-3">
                  <dt className="text-[0.62rem] uppercase tracking-[0.14em] text-cream-3">{k}</dt>
                  <dd className="mt-1 text-[0.9rem] text-cream">{v}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="mt-10">
            <h2 className="font-display text-[1.5rem]">What the car comes with</h2>
            <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {car.features.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-[0.9rem] text-cream-2">
                  <span className="mt-[3px] text-leaf">✓</span>
                  {f}
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-10 rounded-2xl border border-line bg-ink-2 p-6">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-leaf" />
              <p className="text-[0.62rem] uppercase tracking-[0.16em] text-cream-3">
                Checked before it went live
              </p>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {[
                ["Dealer visited in person", "We see the car, the yard and the paperwork before listing."],
                ["Duty and customs", "Cleared status noted on every listing. Ask for the document."],
                ["Mileage read at the car", "Odometer photographed, not copied from a dealer's message."],
                ["Price agreed with the dealer", "The asking price and his private floor are both on file."],
              ].map(([title, body]) => (
                <div key={title}>
                  <p className="text-[0.88rem] text-cream">{title}</p>
                  <p className="mt-1 text-[0.8rem] leading-relaxed text-cream-3">{body}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* price panel */}
        <aside className="lg:sticky lg:top-24">
          <div className="rounded-2xl border border-line bg-ink-2 p-6">
            <p className="text-[0.62rem] uppercase tracking-[0.16em] text-cream-3">
              Dealer&apos;s asking price
            </p>
            <p className="mt-1 font-display text-[2.5rem] leading-none tabular-nums">
              {cedi(car.askPrice)}
            </p>

            {car.negotiable ? (
              <>
                <p className="mt-3 text-[0.85rem] leading-relaxed text-cream-2">
                  He has a private floor below this. Name your budget and the site will find out how
                  far down he will go.
                </p>
                <Link
                  href={`/cars/${car.slug}/bargain`}
                  className="btn btn-primary mt-5 w-full !py-3"
                >
                  Bargain this price
                </Link>
              </>
            ) : (
              <>
                <p className="mt-3 text-[0.85rem] leading-relaxed text-cream-2">
                  This dealer is firm on this car and told us so. No bargaining room, no games — the
                  number is the number.
                </p>
                <a
                  href={whatsappLink(
                    brand.whatsapp,
                    `Hi Kaa, I'm interested in the ${car.year} ${car.make} ${car.model} at ${cedi(car.askPrice)}.`,
                  )}
                  className="btn btn-primary mt-5 w-full !py-3"
                >
                  Ask us about it
                </a>
              </>
            )}

            <a
              href={whatsappLink(
                brand.whatsapp,
                `Hi Kaa, I'd like to book an inspection for the ${car.year} ${car.make} ${car.model}.`,
              )}
              target="_blank"
              rel="noreferrer"
              className="btn btn-ghost mt-2 w-full"
            >
              Book an inspection
            </a>

            <div className="mt-5 space-y-2 border-t border-line pt-4 text-[0.78rem] text-cream-2">
              <p className="flex items-center justify-between">
                <span className="text-cream-3">Yard</span>
                {dealer?.name ?? car.dealerName}
              </p>
              <p className="flex items-center justify-between">
                <span className="text-cream-3">Area</span>
                {car.dealerArea}
              </p>
              <p className="flex items-center justify-between">
                <span className="text-cream-3">Phone</span>
                <span className="text-cream-3">Released after a deal</span>
              </p>
              <p className="flex items-center justify-between">
                <span className="text-cream-3">Our fee</span>
                <span>Nothing from you</span>
              </p>
            </div>
          </div>

          <p className="mt-3 px-1 text-[0.72rem] leading-relaxed text-cream-3">
            Prices are quoted by the dealer in cedis and checked against the car. Payment goes to the
            dealer, after inspection — never to us.
          </p>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="mt-16">
          <div className="flex items-end justify-between border-b border-line pb-4">
            <h2 className="font-display text-[1.7rem]">Close to the same money</h2>
            <Link href="/cars" className="text-[0.8rem] text-cream-2 hover:text-cream">
              All cars →
            </Link>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((c) => (
              <CarCard key={c.id} car={c} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
