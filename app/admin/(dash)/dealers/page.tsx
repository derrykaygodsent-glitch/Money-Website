import { saveDealerAction } from "@/app/admin/actions";
import { listDealers, listListings } from "@/lib/store";
import { prettyPhone, whatsappLink } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminDealers() {
  const [dealers, listings] = await Promise.all([listDealers(), listListings()]);

  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
      <div>
        <h2 className="font-display text-[1.7rem] leading-none">Dealers</h2>
        <p className="mt-1.5 text-[0.82rem] text-cream-3">
          The yards behind the stock. Phone numbers here are the ones released to buyers after a deal.
        </p>

        <div className="mt-5 space-y-3">
          {dealers.map((dealer) => {
            const count = listings.filter((l) => l.dealerId === dealer.id).length;
            return (
              <div key={dealer.id} className="rounded-xl border border-line bg-ink-2 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-[0.95rem] text-cream">{dealer.name}</p>
                    <p className="text-[0.76rem] text-cream-3">
                      {dealer.area} · {count} cars listed
                    </p>
                  </div>
                  {dealer.verified && (
                    <span className="rounded-full border border-leaf/30 bg-leaf/10 px-2 py-0.5 text-[0.64rem] text-leaf">
                      Verified
                    </span>
                  )}
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-3 text-[0.78rem] text-cream-2">
                  <span className="tabular-nums">{prettyPhone(dealer.phone)}</span>
                  <a
                    href={whatsappLink(dealer.whatsapp ?? dealer.phone)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-cream-3 hover:text-cream"
                  >
                    WhatsApp
                  </a>
                </div>
                {dealer.note && (
                  <p className="mt-2 text-[0.76rem] leading-relaxed text-cream-3">{dealer.note}</p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <form action={saveDealerAction} className="rounded-xl border border-line bg-ink-2 p-5">
        <h3 className="text-[0.95rem] text-cream">Add a dealer</h3>
        <div className="mt-4 space-y-3">
          <label className="block">
            <span className="eyebrow">Yard name</span>
            <input name="name" className="input mt-1.5" placeholder="Mensah Autos" required />
          </label>
          <label className="block">
            <span className="eyebrow">Phone</span>
            <input name="phone" className="input mt-1.5" placeholder="0244000101" required />
          </label>
          <label className="block">
            <span className="eyebrow">WhatsApp (233…)</span>
            <input name="whatsapp" className="input mt-1.5" placeholder="233244000101" />
          </label>
          <label className="block">
            <span className="eyebrow">Area</span>
            <input name="area" className="input mt-1.5" placeholder="Spintex" required />
          </label>
          <label className="block">
            <span className="eyebrow">Note</span>
            <textarea name="note" rows={3} className="input mt-1.5" placeholder="What they stock, how they work" />
          </label>
          <label className="flex items-center gap-2 text-[0.82rem] text-cream-2">
            <input type="checkbox" name="verified" defaultChecked className="h-4 w-4 accent-[#D8A757]" />
            Visited and verified in person
          </label>
        </div>
        <button type="submit" className="btn btn-primary mt-4 w-full !py-2.5 text-[0.82rem]">
          Save dealer
        </button>
      </form>
    </div>
  );
}
