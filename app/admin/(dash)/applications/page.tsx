import { setApplicationStatusAction } from "@/app/admin/actions";
import { listApplications } from "@/lib/store";
import { prettyPhone, timeAgo, whatsappLink } from "@/lib/format";

export const dynamic = "force-dynamic";

const STATUSES = ["new", "contacted", "onboarded", "passed"] as const;

export default async function AdminApplications() {
  const applications = await listApplications();

  return (
    <div>
      <h2 className="font-display text-[1.7rem] leading-none">Dealers who want in</h2>
      <p className="mt-1.5 text-[0.82rem] text-cream-3">
        {applications.length} requests from the &ldquo;List your stock&rdquo; form. Call, visit the
        yard, agree floors, then add the cars.
      </p>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {applications.map((app) => (
          <div key={app.id} className="rounded-xl border border-line bg-ink-2 p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[1rem] text-cream">{app.dealerName}</p>
                <p className="text-[0.78rem] text-cream-3">
                  {app.area} · {app.stockCount} cars · {timeAgo(app.createdAt)}
                </p>
              </div>
              <span
                className={`rounded-full border px-2.5 py-1 text-[0.66rem] capitalize ${
                  app.status === "new"
                    ? "border-gold/30 bg-gold/10 text-gold"
                    : app.status === "onboarded"
                      ? "border-leaf/30 bg-leaf/10 text-leaf"
                      : "border-line bg-ink-3 text-cream-3"
                }`}
              >
                {app.status}
              </span>
            </div>

            <p className="mt-3 text-[0.82rem] text-cream-2">
              {app.contactName} · {prettyPhone(app.phone)}
            </p>
            {app.notes && (
              <p className="mt-2 rounded-lg border border-line bg-ink/40 p-2.5 text-[0.78rem] leading-relaxed text-cream-3">
                {app.notes}
              </p>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <a
                href={whatsappLink(
                  app.phone,
                  `Hi ${app.contactName}, this is Kaa. Thanks for asking about listing ${app.dealerName}'s cars…`,
                )}
                target="_blank"
                rel="noreferrer"
                className="btn btn-quiet !py-2 text-[0.76rem]"
              >
                WhatsApp
              </a>
              <a href={`tel:${app.phone}`} className="btn btn-quiet !py-2 text-[0.76rem]">
                Call
              </a>
              <div className="ml-auto flex gap-1.5">
                {STATUSES.filter((s) => s !== app.status).map((s) => (
                  <form key={s} action={setApplicationStatusAction}>
                    <input type="hidden" name="id" value={app.id} />
                    <input type="hidden" name="status" value={s} />
                    <button
                      type="submit"
                      className="rounded-full border border-line px-2.5 py-1 text-[0.68rem] capitalize text-cream-3 transition-colors hover:border-line-strong hover:text-cream"
                    >
                      {s}
                    </button>
                  </form>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {applications.length === 0 && (
        <p className="mt-6 rounded-xl border border-line bg-ink-2 p-8 text-center text-[0.85rem] text-cream-3">
          No applications yet. Share <span className="text-cream-2">/dealers</span> with the yards you
          already know.
        </p>
      )}
    </div>
  );
}
