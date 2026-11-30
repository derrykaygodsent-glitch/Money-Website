import Link from "next/link";
import { notFound } from "next/navigation";
import ListingForm from "@/components/admin/ListingForm";
import { deleteListingAction } from "@/app/admin/actions";
import { getListing, listDealers, listLeads } from "@/lib/store";
import { cedi, prettyPhone, timeAgo } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function EditListingPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ e?: string }>;
}) {
  const { id } = await params;
  const { e } = await searchParams;
  const [listing, dealers, leads] = await Promise.all([
    getListing(id),
    listDealers(),
    listLeads(),
  ]);
  if (!listing) notFound();

  const listingLeads = leads.filter((l) => l.listingId === listing.id);

  return (
    <div className="grid gap-8 lg:grid-cols-[1.6fr_0.8fr] lg:items-start">
      <div>
        <Link href="/admin/listings" className="text-[0.78rem] text-cream-3 hover:text-cream">
          ← Stock
        </Link>
        <h2 className="mt-3 font-display text-[1.9rem] leading-none">
          {listing.year} {listing.make} {listing.model}
        </h2>
        <p className="mt-2 text-[0.82rem] text-cream-3">
          Live at <Link href={`/cars/${listing.slug}`} className="link-underline">/cars/{listing.slug}</Link>
        </p>
        {e && (
          <p className="mt-3 rounded-lg border border-clay/40 bg-clay/10 px-3 py-2 text-[0.82rem] text-clay">
            Fill in at least the title, make, model and both prices.
          </p>
        )}
        <div className="mt-6">
          <ListingForm dealers={dealers} listing={listing} />
        </div>

        <form action={deleteListingAction} className="mt-8 border-t border-line pt-5">
          <input type="hidden" name="id" value={listing.id} />
          <button
            type="submit"
            className="rounded-full border border-clay/40 px-4 py-2 text-[0.78rem] text-clay transition-colors hover:bg-clay/10"
          >
            Take this car off the site
          </button>
        </form>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-24">
        <div className="rounded-xl border border-line bg-ink-2 p-5">
          <p className="text-[0.62rem] uppercase tracking-[0.14em] text-cream-3">
            Buyer interest
          </p>
          <p className="mt-1 font-display text-[1.7rem] leading-none">{listingLeads.length}</p>
          <p className="mt-1 text-[0.72rem] text-cream-3">
            {listingLeads.filter((l) => l.status === "accepted").length} agreed ·{" "}
            {listingLeads.filter((l) => l.status === "declined").length} walked away
          </p>
          <div className="mt-4 space-y-2.5">
            {listingLeads.slice(0, 5).map((l) => (
              <div key={l.id} className="text-[0.78rem]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-cream-2">
                    {l.buyerName} · {prettyPhone(l.buyerPhone)}
                  </span>
                  <span className="tabular-nums text-cream-3">{cedi(l.openingBudget)}</span>
                </div>
                <p className="text-[0.68rem] text-cream-3">
                  {l.status} · {timeAgo(l.updatedAt)}
                </p>
              </div>
            ))}
            {listingLeads.length === 0 && (
              <p className="text-[0.78rem] text-cream-3">No bargains on this car yet.</p>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-line bg-ink-2 p-5 text-[0.78rem] leading-relaxed text-cream-3">
          <p className="text-cream-2">Changing the floor</p>
          <p className="mt-1">
            Lowering the buyer floor makes the car cheaper to sell and cuts your commission. Raising
            it protects the cut but loses deals. Change it only when the dealer calls.
          </p>
        </div>
      </aside>
    </div>
  );
}
