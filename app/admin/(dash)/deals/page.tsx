import Link from "next/link";
import { setDealStatusAction } from "@/app/admin/actions";
import { listDeals, listLeads, listListings } from "@/lib/store";
import { cedi, dateShort, prettyPhone } from "@/lib/format";

export const dynamic = "force-dynamic";

const NEXT: Record<string, { to: string; label: string }[]> = {
  agreed: [
    { to: "sold", label: "Mark sold" },
    { to: "cancelled", label: "Fell through" },
  ],
  sold: [{ to: "paid", label: "Commission paid" }],
  paid: [],
  cancelled: [{ to: "agreed", label: "Reopen" }],
};

export default async function AdminDeals() {
  const [deals, listings, leads] = await Promise.all([listDeals(), listListings(), listLeads()]);
  const listingById = new Map(listings.map((l) => [l.id, l]));
  const leadById = new Map(leads.map((l) => [l.id, l]));

  const owed = deals
    .filter((d) => d.status === "agreed" || d.status === "sold")
    .reduce((s, d) => s + d.commissionAmount, 0);
  const paid = deals.filter((d) => d.status === "paid").reduce((s, d) => s + d.commissionAmount, 0);
  const volume = deals
    .filter((d) => d.status !== "cancelled")
    .reduce((s, d) => s + d.agreedPrice, 0);

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { k: "Commission owed to you", v: cedi(owed) },
          { k: "Commission collected", v: cedi(paid) },
          { k: "Cars agreed through Kaa", v: cedi(volume) },
        ].map((s) => (
          <div key={s.k} className="rounded-xl border border-line bg-ink-2 p-5">
            <p className="text-[0.6rem] uppercase tracking-[0.14em] text-cream-3">{s.k}</p>
            <p className="mt-1.5 font-display text-[1.7rem] leading-none tabular-nums">{s.v}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-8 font-display text-[1.7rem] leading-none">The book</h2>
      <p className="mt-1.5 text-[0.82rem] text-cream-3">
        A deal is created the moment a buyer and the site agree a price. Nothing is invoiced until
        you mark it sold.
      </p>

      <div className="mt-5 space-y-3">
        {deals.map((deal) => {
          const car = listingById.get(deal.listingId);
          const lead = leadById.get(deal.leadId);
          return (
            <div
              key={deal.id}
              className="flex flex-wrap items-center gap-4 rounded-xl border border-line bg-ink-2 p-4"
            >
              <div className="min-w-[180px] flex-1">
                <p className="text-[0.88rem] text-cream">
                  {car ? `${car.year} ${car.make} ${car.model}` : "Car removed"}
                </p>
                <p className="text-[0.72rem] text-cream-3">
                  {lead ? `${lead.buyerName} · ${prettyPhone(lead.buyerPhone)}` : "Buyer unknown"} ·{" "}
                  {dateShort(deal.createdAt)}
                </p>
              </div>

              <div className="min-w-[90px]">
                <p className="text-[0.6rem] uppercase tracking-[0.12em] text-cream-3">Agreed</p>
                <p className="tabular-nums text-[0.88rem] text-cream">{cedi(deal.agreedPrice)}</p>
              </div>

              <div className="min-w-[100px]">
                <p className="text-[0.6rem] uppercase tracking-[0.12em] text-cream-3">
                  Commission {deal.commissionPct}%
                </p>
                <p className="tabular-nums text-[0.88rem] text-gold">{cedi(deal.commissionAmount)}</p>
              </div>

              <div className="min-w-[90px]">
                <p className="text-[0.6rem] uppercase tracking-[0.12em] text-cream-3">Dealer nets</p>
                <p className="tabular-nums text-[0.88rem] text-cream-2">{cedi(deal.dealerNet)}</p>
              </div>

              <span
                className={`rounded-full border px-2.5 py-1 text-[0.66rem] capitalize ${
                  deal.status === "paid"
                    ? "border-leaf/30 bg-leaf/10 text-leaf"
                    : deal.status === "cancelled"
                      ? "border-line bg-ink-3 text-cream-3"
                      : "border-gold/30 bg-gold/10 text-gold"
                }`}
              >
                {deal.status}
              </span>

              <div className="ml-auto flex gap-2">
                {(NEXT[deal.status] ?? []).map((action) => (
                  <form key={action.to} action={setDealStatusAction}>
                    <input type="hidden" name="id" value={deal.id} />
                    <input type="hidden" name="status" value={action.to} />
                    <button
                      type="submit"
                      className="rounded-full border border-line px-3 py-1.5 text-[0.75rem] text-cream-2 transition-colors hover:border-line-strong hover:text-cream"
                    >
                      {action.label}
                    </button>
                  </form>
                ))}
              </div>
            </div>
          );
        })}

        {deals.length === 0 && (
          <div className="rounded-xl border border-line bg-ink-2 p-8 text-center">
            <p className="font-display text-[1.4rem]">No deals yet</p>
            <p className="mx-auto mt-1.5 max-w-sm text-[0.85rem] text-cream-3">
              When a buyer accepts a price, the deal lands here with the commission already worked
              out.{" "}
              <Link href="/cars" className="link-underline">
                Do a test bargain
              </Link>{" "}
              to see it work.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
