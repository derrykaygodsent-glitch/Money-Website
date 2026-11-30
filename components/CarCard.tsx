import Link from "next/link";
import type { PublicListing } from "@/lib/types";
import { cedi, km } from "@/lib/format";

export default function CarCard({ car }: { car: PublicListing }) {
  return (
    <Link
      href={`/cars/${car.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-ink-2 transition-colors hover:border-line-strong"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-ink-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={car.images[0]}
          alt={car.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3">
          {car.verified && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ink/80 px-2.5 py-1 text-[0.62rem] uppercase tracking-[0.14em] text-cream backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-leaf" />
              Dealer verified
            </span>
          )}
          {car.status !== "available" && (
            <span className="rounded-full bg-clay px-2.5 py-1 text-[0.62rem] uppercase tracking-[0.14em] text-ink">
              {car.status}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <p className="text-[0.7rem] uppercase tracking-[0.14em] text-cream-3">
            {car.year} · {car.location}
          </p>
          <h3 className="mt-1 font-display text-[1.3rem] leading-tight text-cream">
            {car.make} {car.model}
          </h3>
          <p className="mt-1 text-[0.8rem] text-cream-2">
            {km(car.mileageKm)} · {car.transmission} · {car.fuel}
          </p>
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-line pt-3">
          <div>
            <p className="text-[0.62rem] uppercase tracking-[0.16em] text-cream-3">Asking</p>
            <p className="text-[1.05rem] tabular-nums text-cream">{cedi(car.askPrice)}</p>
          </div>
          {car.negotiable ? (
            <span className="text-[0.78rem] text-gold transition-transform group-hover:translate-x-0.5">
              Bargain →
            </span>
          ) : (
            <span className="text-[0.72rem] uppercase tracking-[0.12em] text-cream-3">Firm price</span>
          )}
        </div>
      </div>
    </Link>
  );
}
