import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import BargainRoom from "@/components/BargainRoom";
import { loadBargain } from "@/lib/bargain";
import { getDealer, getListingBySlug, toPublicListing } from "@/lib/store";
import { buyerFloor, hasRoomToBargain } from "@/lib/negotiate";

export const dynamic = "force-dynamic";

type Params = Promise<{ slug: string }>;
type Search = Promise<{ lead?: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const listing = await getListingBySlug(slug);
  if (!listing) return { title: "Bargaining room" };
  return {
    title: `Bargain · ${listing.year} ${listing.title}`,
    description: `Name your budget for the ${listing.year} ${listing.title} and let Kaa bargain with the dealer.`,
  };
}

export default async function BargainPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Search;
}) {
  const { slug } = await params;
  const { lead } = await searchParams;

  const listing = await getListingBySlug(slug);
  if (!listing) notFound();

  const floor = buyerFloor(listing.dealerNetFloor, listing.commissionPct);
  if (!hasRoomToBargain(listing.askPrice, floor)) redirect(`/cars/${slug}`);

  const dealer = await getDealer(listing.dealerId);
  const car = toPublicListing(listing, dealer);

  // Resuming an existing session? Only if the lead belongs to this car.
  let initialView = null;
  if (lead) {
    const view = await loadBargain(lead);
    if (view && view.listingId === listing.id) initialView = view;
  }

  return (
    <div className="shell py-10">
      <BargainRoom listing={car} initialView={initialView} />
    </div>
  );
}
