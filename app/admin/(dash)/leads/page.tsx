import Link from "next/link";
import { listLeads, listListings } from "@/lib/store";
import { cedi, prettyPhone, timeAgo, whatsappLink } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminLeads() {
  const [leads, listings] = await Promise.all([listLeads(), listListings()]);
  const listingById = new Map(listings.map((l) => [l.id, l]));

  const agreed = leads.filter((l) => l.status === "accepted");
  const pool = leads.filter((l) => l.status !== "accepted");

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-[1.7rem] leading-none">Buyers</h2>
          <p className="mt-1.5 text-[0.82rem] text-cream-3">
            {leads.length} bargains · {agreed.length} agreed a price · {pool.length} still warm
          </p>
        </div>
        <p className="max-w-sm text-[0.72rem] leading-relaxed text-cream-3">
          Every bargain is a lead with a budget attached, even the ones that walked. This list is the
          real asset — it is who to call when a new car lands.
        </p>
      </div>

      <div className="mt-5 overflow-x-auto rounded-xl border border-line bg-ink-2">
        <table className="w-full min-w-[860px] text-left text-[0.82rem]">
          <thead className="border-b border-line text-[0.62rem] uppercase tracking-[0.14em] text-cream-3">
            <tr>
              <th className="px-4 py-3 font-normal">Buyer</th>
              <th className="px-4 py-3 font-normal">Car</th>
              <th className="px-4 py-3 text-right font-normal">Opening budget</th>
              <th className="px-4 py-3 text-right font-normal">Agreed</th>
              <th className="px-4 py-3 font-normal">Round</th>
              <th className="px-4 py-3 font-normal">Status</th>
              <th className="px-4 py-3 font-normal">Last move</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {leads.map((lead) => {
              const car = listingById.get(lead.listingId);
              const kaaReplies = lead.rounds.filter((r) => r.from === "kaa" && r.kind !== "accept").length;
              return (
                <tr key={lead.id} className="hover:bg-ink-3/50">
                  <td className="px-4 py-3">
                    <p className="text-cream">{lead.buyerName}</p>
                    <p className="text-[0.72rem] text-cream-3">{prettyPhone(lead.buyerPhone)}</p>
                  </td>
                  <td className="px-4 py-3 text-cream-2">
                    {car ? (
                      <Link href={`/admin/listings/${car.id}`} className="hover:text-cream">
                        {car.year} {car.make} {car.model}
                      </Link>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-cream-2">
                    {cedi(lead.openingBudget)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {lead.agreedPrice ? (
                      <span className="text-leaf">{cedi(lead.agreedPrice)}</span>
                    ) : (
                      <span className="text-cream-3">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-cream-2">{kaaReplies}/3</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[0.66rem] capitalize ${
                        lead.status === "accepted"
                          ? "border-leaf/30 bg-leaf/10 text-leaf"
                          : lead.status === "declined"
                            ? "border-clay/30 bg-clay/10 text-clay"
                            : "border-line bg-ink-3 text-cream-2"
                      }`}
                    >
                      {lead.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[0.74rem] text-cream-3">{timeAgo(lead.updatedAt)}</td>
                  <td className="px-4 py-3 text-right">
                    <a
                      href={whatsappLink(
                        lead.buyerPhone,
                        `Hi ${lead.buyerName}, this is Kaa. About the ${car ? `${car.year} ${car.make} ${car.model}` : "car"} you bargained on…`,
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[0.78rem] text-cream-2 hover:text-cream"
                    >
                      WhatsApp
                    </a>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {leads.length === 0 && (
          <p className="p-6 text-[0.85rem] text-cream-3">No bargains yet.</p>
        )}
      </div>
    </div>
  );
}
