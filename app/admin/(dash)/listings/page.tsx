import Link from "next/link";
import { listDealers, listListings } from "@/lib/store";
import { buyerFloor, hasRoomToBargain } from "@/lib/negotiate";
import { cedi, km } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminListings() {
  const [listings, dealers] = await Promise.all([listListings(), listDealers()]);
  const dealerById = new Map(dealers.map((d) => [d.id, d]));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-[1.7rem] leading-none">Stock</h2>
          <p className="mt-1.5 text-[0.82rem] text-cream-3">
            {listings.length} cars on file · floors are private, shown here only
          </p>
        </div>
        <Link href="/admin/listings/new" className="btn btn-primary !py-2.5 text-[0.82rem]">
          Add a car
        </Link>
      </div>

      <div className="mt-5 overflow-x-auto rounded-xl border border-line bg-ink-2">
        <table className="w-full min-w-[820px] text-left text-[0.82rem]">
          <thead className="border-b border-line text-[0.62rem] uppercase tracking-[0.14em] text-cream-3">
            <tr>
              <th className="px-4 py-3 font-normal">Car</th>
              <th className="px-4 py-3 font-normal">Dealer</th>
              <th className="px-4 py-3 text-right font-normal">Asking</th>
              <th className="px-4 py-3 text-right font-normal">Floor</th>
              <th className="px-4 py-3 text-right font-normal">Cut</th>
              <th className="px-4 py-3 font-normal">Bargain</th>
              <th className="px-4 py-3 font-normal">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {listings.map((l) => {
              const floor = buyerFloor(l.dealerNetFloor, l.commissionPct);
              const open = hasRoomToBargain(l.askPrice, floor);
              return (
                <tr key={l.id} className="hover:bg-ink-3/50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={l.images[0]} alt="" className="h-10 w-14 rounded object-cover" />
                      <div>
                        <p className="text-cream">
                          {l.year} {l.make} {l.model}
                        </p>
                        <p className="text-[0.7rem] text-cream-3">
                          {km(l.mileageKm)} · {l.location}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-cream-2">{dealerById.get(l.dealerId)?.name ?? "—"}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-cream">{cedi(l.askPrice)}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-cream-2">{cedi(floor)}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-gold">
                    {l.commissionPct}%
                  </td>
                  <td className="px-4 py-3">
                    <span className={open ? "text-leaf" : "text-cream-3"}>
                      {open ? "Open" : "Firm"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full border border-line px-2 py-0.5 text-[0.66rem] capitalize text-cream-2">
                      {l.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/listings/${l.id}`}
                      className="text-[0.78rem] text-cream-2 hover:text-cream"
                    >
                      Edit →
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {listings.length === 0 && (
        <p className="mt-6 text-[0.85rem] text-cream-3">
          No stock yet. Add your first car and it appears on the lot immediately.
        </p>
      )}
    </div>
  );
}
