import Link from "next/link";
import { listDeals, listLeads, listListings, listApplications } from "@/lib/store";
import { buyerFloor } from "@/lib/negotiate";
import { cedi, dateShort, prettyPhone, timeAgo } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminOverview() {
  const [listings, leads, deals, applications] = await Promise.all([
    listListings(),
    listLeads(),
    listDeals(),
    listApplications(),
  ]);

  const live = listings.filter((l) => l.status === "available");
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const leadsThisWeek = leads.filter((l) => new Date(l.createdAt).getTime() > weekAgo);

  const owing = deals.filter((d) => d.status === "agreed" || d.status === "sold");
  const collected = deals.filter((d) => d.status === "paid");
  const commissionOwed = owing.reduce((sum, d) => sum + d.commissionAmount, 0);
  const commissionEarned = collected.reduce((sum, d) => sum + d.commissionAmount, 0);

  const conversion = leads.length
    ? Math.round((deals.filter((d) => d.status !== "cancelled").length / leads.length) * 100)
    : 0;

  const listingById = new Map(listings.map((l) => [l.id, l]));

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { k: "Cars live", v: String(live.length), sub: `${listings.length} total on file` },
          { k: "Bargains this week", v: String(leadsThisWeek.length), sub: `${leads.length} all time` },
          { k: "Deals agreed", v: String(deals.filter((d) => d.status !== "cancelled").length), sub: `${conversion}% of bargains` },
          { k: "Commission owed", v: cedi(commissionOwed), sub: `${cedi(commissionEarned)} collected` },
        ].map((card) => (
          <div key={card.k} className="rounded-xl border border-line bg-ink-2 p-5">
            <p className="text-[0.6rem] uppercase tracking-[0.14em] text-cream-3">{card.k}</p>
            <p className="mt-1.5 font-display text-[1.8rem] leading-none tabular-nums">{card.v}</p>
            <p className="mt-1.5 text-[0.72rem] text-cream-3">{card.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <section className="overflow-hidden rounded-xl border border-line bg-ink-2">
          <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
            <h2 className="text-[0.9rem] text-cream">Recent bargains</h2>
            <Link href="/admin/leads" className="text-[0.75rem] text-cream-3 hover:text-cream">
              All buyers →
            </Link>
          </div>
          {leads.length === 0 ? (
            <p className="p-5 text-[0.85rem] text-cream-3">
              No bargains yet. Share a car link on WhatsApp and the first one will land here.
            </p>
          ) : (
            <table className="w-full text-left text-[0.82rem]">
              <tbody className="divide-y divide-line">
                {leads.slice(0, 6).map((lead) => {
                  const car = listingById.get(lead.listingId);
                  return (
                    <tr key={lead.id}>
                      <td className="px-5 py-3">
                        <p className="text-cream">{lead.buyerName}</p>
                        <p className="text-[0.72rem] text-cream-3">{prettyPhone(lead.buyerPhone)}</p>
                      </td>
                      <td className="px-3 py-3 text-cream-2">
                        {car ? `${car.year} ${car.make} ${car.model}` : "—"}
                      </td>
                      <td className="px-3 py-3 text-right tabular-nums text-cream-2">
                        {cedi(lead.openingBudget)}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <StatusPill status={lead.status} />
                        <p className="mt-1 text-[0.68rem] text-cream-3">{timeAgo(lead.updatedAt)}</p>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </section>

        <section className="rounded-xl border border-line bg-ink-2">
          <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
            <h2 className="text-[0.9rem] text-cream">Money on the table</h2>
            <Link href="/admin/deals" className="text-[0.75rem] text-cream-3 hover:text-cream">
              Deals →
            </Link>
          </div>
          <div className="divide-y divide-line">
            {owing.length === 0 && (
              <p className="p-5 text-[0.85rem] text-cream-3">Nothing outstanding.</p>
            )}
            {owing.slice(0, 5).map((deal) => {
              const car = listingById.get(deal.listingId);
              return (
                <div key={deal.id} className="flex items-center justify-between gap-3 px-5 py-3">
                  <div>
                    <p className="text-[0.82rem] text-cream">
                      {car ? `${car.make} ${car.model}` : "Car"}
                    </p>
                    <p className="text-[0.7rem] text-cream-3">{dateShort(deal.createdAt)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[0.85rem] tabular-nums text-gold">{cedi(deal.commissionAmount)}</p>
                    <p className="text-[0.68rem] text-cream-3">on {cedi(deal.agreedPrice)}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-line bg-ink-2 p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[0.9rem] text-cream">Floors you are protecting</h2>
            <Link href="/admin/listings" className="text-[0.75rem] text-cream-3 hover:text-cream">
              Manage →
            </Link>
          </div>
          <div className="mt-3 space-y-2.5">
            {live.slice(0, 5).map((l) => {
              const floor = buyerFloor(l.dealerNetFloor, l.commissionPct);
              return (
                <div key={l.id} className="flex items-center justify-between gap-3 text-[0.8rem]">
                  <span className="truncate text-cream-2">
                    {l.year} {l.make} {l.model}
                  </span>
                  <span className="shrink-0 tabular-nums text-cream-3">
                    {cedi(l.askPrice)} → {cedi(floor)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-line bg-ink-2 p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[0.9rem] text-cream">Dealers waiting</h2>
            <Link href="/admin/applications" className="text-[0.75rem] text-cream-3 hover:text-cream">
              Applications →
            </Link>
          </div>
          {applications.length === 0 ? (
            <p className="mt-3 text-[0.85rem] text-cream-3">No applications yet.</p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {applications.slice(0, 4).map((a) => (
                <div key={a.id} className="flex items-center justify-between gap-3 text-[0.8rem]">
                  <span className="truncate text-cream-2">
                    {a.dealerName} · {a.area}
                  </span>
                  <span className="shrink-0 text-cream-3">{a.stockCount} cars</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const tone =
    status === "accepted"
      ? "text-leaf border-leaf/30 bg-leaf/10"
      : status === "declined"
        ? "text-clay border-clay/30 bg-clay/10"
        : "text-cream-2 border-line bg-ink-3";
  return (
    <span className={`rounded-full border px-2 py-0.5 text-[0.66rem] capitalize ${tone}`}>
      {status}
    </span>
  );
}
