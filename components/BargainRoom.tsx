"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { beginBargain, counterOffer } from "@/app/actions/bargain";
import { cedi, prettyPhone, whatsappLink } from "@/lib/format";
import type { BargainView, PublicListing } from "@/lib/types";

type Props = {
  listing: PublicListing;
  initialView: BargainView | null;
};

export default function BargainRoom({ listing, initialView }: Props) {
  const router = useRouter();
  const [view, setView] = useState<BargainView | null>(initialView);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [budget, setBudget] = useState("");
  const [reply, setReply] = useState("");
  const [inputError, setInputError] = useState<string | null>(null);

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (view) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [view?.rounds.length, view?.status]);

  function start(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await beginBargain({
        slug: listing.slug,
        name,
        phone,
        offer: Number(budget.replace(/[^\d]/g, "")),
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setView(result.view);
      window.history.replaceState(null, "", `?lead=${result.view.leadId}`);
    });
  }

  function send(amount: number) {
    if (!view) return;
    setInputError(null);
    setError(null);
    if (!Number.isFinite(amount) || amount < 5000) {
      setInputError("Enter a real number.");
      return;
    }
    startTransition(async () => {
      const result = await counterOffer({ leadId: view.leadId, offer: amount });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setReply("");
      setView(result.view);
    });
  }

  const rounds = view?.rounds ?? [];
  const lastKaa = [...rounds].reverse().find((r) => r.from === "kaa");
  const suggestions = [0.95, 0.9, 0.85].map((p) => Math.round((listing.askPrice * p) / 500) * 500);

  return (
    <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
      {/* ---------------------------------------------------------- car summary */}
      <aside className="lg:sticky lg:top-24">
        <Link
          href={`/cars/${listing.slug}`}
          className="text-[0.75rem] text-cream-3 transition-colors hover:text-cream"
        >
          ← Back to the listing
        </Link>

        <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-ink-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={listing.images[0]}
            alt={listing.title}
            className="aspect-[4/3] w-full object-cover"
          />
          <div className="p-5">
            <p className="text-[0.68rem] uppercase tracking-[0.16em] text-cream-3">
              {listing.year} · {listing.location}
            </p>
            <h1 className="mt-1.5 font-display text-[1.6rem] leading-tight">
              {listing.make} {listing.model} {listing.trim ?? ""}
            </h1>
            <div className="mt-4 flex items-end justify-between border-t border-line pt-4">
              <div>
                <p className="text-[0.62rem] uppercase tracking-[0.16em] text-cream-3">Asking</p>
                <p className="text-[1.25rem] tabular-nums">{cedi(listing.askPrice)}</p>
              </div>
              <div className="text-right">
                <p className="text-[0.62rem] uppercase tracking-[0.16em] text-cream-3">Dealer</p>
                <p className="text-[0.85rem] text-cream-2">{listing.dealerArea}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 space-y-2.5 text-[0.78rem] leading-relaxed text-cream-3">
          <p className="flex gap-2">
            <span className="text-gold">✦</span> The dealer gave us one private number. It is not
            printed anywhere on this site.
          </p>
          <p className="flex gap-2">
            <span className="text-gold">✦</span> The site moves three times, then stops. Take the
            number on the table or leave it.
          </p>
          <p className="flex gap-2">
            <span className="text-gold">✦</span> Inspect before you pay. Your mechanic is welcome.
          </p>
        </div>
      </aside>

      {/* ---------------------------------------------------------- the room */}
      <section className="overflow-hidden rounded-2xl border border-line bg-ink-2">
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-gold pulse-dot" />
            <span className="text-[0.7rem] uppercase tracking-[0.16em] text-cream-2">
              The bargaining room
            </span>
          </div>
          <span className="text-[0.68rem] text-cream-3">
            {view?.status === "accepted"
              ? "Deal agreed"
              : view
                ? `${view.countersLeft} move${view.countersLeft === 1 ? "" : "s"} left`
                : "Step 1 of 2"}
          </span>
        </div>

        {!view && (
          <form onSubmit={start} className="p-5 sm:p-7">
            <h2 className="font-display text-[1.9rem] leading-tight">Name the number you can do.</h2>
            <p className="mt-2 max-w-md text-[0.88rem] leading-relaxed text-cream-2">
              Not a wish, not a lowball. The amount you can actually put on this car. We take it to
              the dealer and come back with a real position.
            </p>

            <div className="mt-6">
              <label className="eyebrow" htmlFor="budget">
                Your budget
              </label>
              <div className="mt-2 flex items-center gap-2 rounded-xl border border-line-strong bg-ink px-4 py-3 focus-within:border-gold">
                <span className="text-[0.9rem] text-cream-3">GHS</span>
                <input
                  id="budget"
                  inputMode="numeric"
                  autoComplete="off"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value.replace(/[^\d]/g, ""))}
                  placeholder="250000"
                  className="w-full bg-transparent text-[1.5rem] tabular-nums outline-none placeholder:text-cream-3/50"
                />
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setBudget(String(s))}
                    className="rounded-full border border-line px-3 py-1.5 text-[0.75rem] text-cream-2 transition-colors hover:border-gold hover:text-cream"
                  >
                    {cedi(s)}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="eyebrow" htmlFor="name">
                  Your name
                </label>
                <input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Kwame"
                  className="input mt-2"
                  autoComplete="name"
                />
              </div>
              <div>
                <label className="eyebrow" htmlFor="phone">
                  Phone
                </label>
                <input
                  id="phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="024 000 0000"
                  className="input mt-2"
                  inputMode="tel"
                  autoComplete="tel"
                />
              </div>
            </div>

            {error && <p className="mt-4 text-[0.85rem] text-clay">{error}</p>}

            <button type="submit" className="btn btn-primary mt-6 w-full" disabled={pending}>
              {pending ? "Talking to the dealer…" : "Send my number to the dealer"}
            </button>

            <p className="mt-3 text-center text-[0.72rem] leading-relaxed text-cream-3">
              Your name and number are only released to the dealer once you agree on a price.
            </p>
          </form>
        )}

        {view && (
          <div className="flex flex-col">
            <div className="max-h-[46vh] min-h-[280px] space-y-3 overflow-y-auto p-5 sm:p-6">
              <div className="rounded-2xl rounded-bl-md border border-line bg-ink-3 px-4 py-3 text-[0.85rem] leading-relaxed text-cream-2">
                {listing.make} {listing.model} {listing.trim ?? ""}, asking{" "}
                <span className="text-cream">{cedi(listing.askPrice)}</span>. What can you do on it?
              </div>

              {rounds.map((round, i) =>
                round.from === "buyer" ? (
                  <div key={i} className="flex justify-end">
                    <div className="max-w-[82%] rounded-2xl rounded-br-md bg-gold px-4 py-2.5 text-[0.9rem] tabular-nums text-ink">
                      {cedi(round.amount)}
                    </div>
                  </div>
                ) : round.kind === "accept" ? (
                  <div key={i} className="flex justify-start">
                    <div className="max-w-[92%] rounded-2xl rounded-bl-md border border-leaf/40 bg-leaf/10 p-4">
                      <p className="text-[0.62rem] uppercase tracking-[0.16em] text-leaf">
                        Deal agreed · {cedi(round.amount)}
                      </p>
                      <p className="mt-1.5 text-[0.9rem] leading-relaxed text-cream">
                        {round.text ??
                          `Done at ${cedi(round.amount)}. Releasing the dealer's contact below.`}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div key={i} className="flex justify-start">
                    <div className="max-w-[88%] rounded-2xl rounded-bl-md border border-line bg-ink-3 px-4 py-2.5 text-[0.88rem] leading-relaxed text-cream-2">
                      {round.text ?? `My number is ${cedi(round.amount)}.`}
                    </div>
                  </div>
                ),
              )}

              {pending && (
                <div className="flex justify-start">
                  <div className="flex gap-1.5 rounded-2xl rounded-bl-md border border-line bg-ink-3 px-4 py-3">
                    {[0, 1, 2].map((d) => (
                      <span
                        key={d}
                        className="h-1.5 w-1.5 rounded-full bg-cream-3 pulse-dot"
                        style={{ animationDelay: `${d * 180}ms` }}
                      />
                    ))}
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* -------------------------------------------------- accepted */}
            {view.status === "accepted" && view.dealer && (
              <div className="border-t border-line bg-leaf/[0.06] p-5 sm:p-6">
                <p className="text-[0.62rem] uppercase tracking-[0.16em] text-leaf">
                  Contact released · agreed at {cedi(view.agreedPrice ?? 0)}
                </p>
                <p className="mt-2 font-display text-[1.6rem] leading-tight">{view.dealer.name}</p>
                <p className="text-[0.85rem] text-cream-2">{view.dealer.area}</p>
                <p className="mt-3 text-[1.35rem] tabular-nums">{prettyPhone(view.dealer.phone)}</p>

                <div className="mt-4 flex flex-wrap gap-2">
                  <a href={`tel:${view.dealer.phone}`} className="btn btn-primary !py-2.5 text-[0.82rem]">
                    Call the dealer
                  </a>
                  <a
                    href={whatsappLink(
                      view.dealer.whatsapp ?? view.dealer.phone,
                      `Hello ${view.dealer.name}, Kaa sent me about the ${listing.make} ${listing.model} at ${cedi(view.agreedPrice ?? 0)}.`,
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-ghost !py-2.5 text-[0.82rem]"
                  >
                    WhatsApp
                  </a>
                </div>

                <ol className="mt-5 space-y-2 border-t border-line pt-4 text-[0.8rem] leading-relaxed text-cream-2">
                  <li>
                    <span className="mr-2 text-cream-3">1</span>
                    Say &ldquo;Kaa agreed {cedi(view.agreedPrice ?? 0)}&rdquo; when you call. The price
                    is already settled — don&apos;t renegotiate.
                  </li>
                  <li>
                    <span className="mr-2 text-cream-3">2</span>
                    Inspect the car, or bring your mechanic. Any day, before any payment.
                  </li>
                  <li>
                    <span className="mr-2 text-cream-3">3</span>
                    Pay the dealer directly and collect the papers. If anything is not as described,
                    tell us and we pull the listing.
                  </li>
                </ol>
              </div>
            )}

            {/* -------------------------------------------------- declined */}
            {view.status === "declined" && (
              <div className="border-t border-line p-5 sm:p-6">
                <p className="text-[0.62rem] uppercase tracking-[0.16em] text-clay">
                  The dealer didn&apos;t blink
                </p>
                <p className="mt-2 text-[0.9rem] leading-relaxed text-cream-2">
                  His last number was{" "}
                  <span className="text-cream">{cedi(view.siteOffer ?? 0)}</span>. That is the bottom
                  of this car — it will not get cheaper by asking again.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="btn btn-primary !py-2.5 text-[0.82rem]"
                    disabled={pending}
                    onClick={() => send(view.siteOffer ?? 0)}
                  >
                    Take it at {cedi(view.siteOffer ?? 0)}
                  </button>
                  <Link href="/cars" className="btn btn-ghost !py-2.5 text-[0.82rem]">
                    Find something closer to my budget
                  </Link>
                </div>
                <p className="mt-3 text-[0.72rem] text-cream-3">
                  We keep your number on file. If a similar car lands under your budget, we call you
                  first.
                </p>
              </div>
            )}

            {/* -------------------------------------------------- negotiating */}
            {view.status === "negotiating" && (
              <div className="border-t border-line p-4 sm:p-5">
                {error && <p className="mb-3 text-[0.82rem] text-clay">{error}</p>}
                {inputError && <p className="mb-3 text-[0.82rem] text-clay">{inputError}</p>}

                {lastKaa?.amount && (
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => send(lastKaa.amount)}
                    className="mb-3 w-full rounded-xl border border-gold/40 bg-gold/10 px-4 py-2.5 text-[0.85rem] text-gold transition-colors hover:bg-gold/15 disabled:opacity-50"
                  >
                    Accept {cedi(lastKaa.amount)} on the table
                  </button>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    send(Number(reply.replace(/[^\d]/g, "")));
                  }}
                  className="flex items-center gap-2"
                >
                  <div className="flex flex-1 items-center gap-2 rounded-xl border border-line-strong bg-ink px-3.5 py-2.5 focus-within:border-gold">
                    <span className="text-[0.8rem] text-cream-3">GHS</span>
                    <input
                      value={reply}
                      onChange={(e) => setReply(e.target.value.replace(/[^\d]/g, ""))}
                      placeholder="Your counter"
                      inputMode="numeric"
                      className="w-full bg-transparent text-[0.95rem] tabular-nums outline-none placeholder:text-cream-3/60"
                    />
                  </div>
                  <button type="submit" className="btn btn-primary !px-4 !py-2.5" disabled={pending}>
                    Send
                  </button>
                </form>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
