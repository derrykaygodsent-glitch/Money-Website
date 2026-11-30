import Link from "next/link";
import ListingForm from "@/components/admin/ListingForm";
import { listDealers } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function NewListingPage({
  searchParams,
}: {
  searchParams: Promise<{ e?: string }>;
}) {
  const { e } = await searchParams;
  const dealers = await listDealers();

  return (
    <div className="max-w-4xl">
      <Link href="/admin/listings" className="text-[0.78rem] text-cream-3 hover:text-cream">
        ← Stock
      </Link>
      <h2 className="mt-3 font-display text-[1.9rem] leading-none">Add a car</h2>
      <p className="mt-2 text-[0.85rem] text-cream-3">
        Agree the asking price and the dealer&apos;s net floor with him before you fill this in. The
        floor is what the bargaining room is allowed to reach — nothing below it, ever.
      </p>
      {e && (
        <p className="mt-3 rounded-lg border border-clay/40 bg-clay/10 px-3 py-2 text-[0.82rem] text-clay">
          Fill in at least the title, make, model and both prices.
        </p>
      )}
      <div className="mt-6">
        <ListingForm dealers={dealers} />
      </div>
    </div>
  );
}
