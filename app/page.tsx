import Link from "next/link";
import CarCard from "@/components/CarCard";
import HeroBargainDemo from "@/components/HeroBargainDemo";
import { listDealers, listListings, toPublicListing } from "@/lib/store";
import { buyerFloor, hasRoomToBargain } from "@/lib/negotiate";
import { cedi } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [listings, dealers] = await Promise.all([listListings(), listDealers()]);
  const dealerById = new Map(dealers.map((d) => [d.id, d]));

  const publicCars = listings
    .map((l) => toPublicListing(l, dealerById.get(l.dealerId) ?? null))
    .filter((c) => c.status === "available");

  const featured = publicCars.slice(0, 6);
  const gaps = listings
    .map((l) => {
      const floor = buyerFloor(l.dealerNetFloor, l.commissionPct);
      return hasRoomToBargain(l.askPrice, floor) ? (l.askPrice - floor) / l.askPrice : 0;
    })
    .filter((g) => g > 0);
  const avgGap = gaps.length
    ? Math.round((gaps.reduce((a, b) => a + b, 0) / gaps.length) * 100)
    : 0;
  const biggestGap = listings.reduce((max, l) => {
    const floor = buyerFloor(l.dealerNetFloor, l.commissionPct);
    return Math.max(max, hasRoomToBargain(l.askPrice, floor) ? l.askPrice - floor : 0);
  }, 0);

  return (
    <>
      {/* ---------------------------------------------------------------- hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -left-40 top-[-12rem] h-[34rem] w-[34rem] rounded-full bg-[radial-gradient(circle,rgba(110,156,130,0.10),transparent_65%)]" />
          <div className="absolute right-[-16rem] top-10 h-[40rem] w-[40rem] rounded-full bg-[radial-gradient(circle,rgba(216,167,87,0.09),transparent_65%)]" />
        </div>

        <div className="shell grid items-center gap-14 py-14 lg:grid-cols-[1.06fr_1fr] lg:py-20">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="chip !text-cream-2">
                <span className="h-1.5 w-1.5 rounded-full bg-leaf" />
                Accra · verified dealers
              </span>
              <span className="text-[0.72rem] text-cream-3">
                {publicCars.length} cars live · {dealerById.size} dealers
              </span>
            </div>

            <h1 className="mt-6 font-display text-[2.9rem] leading-[0.95] tracking-[-0.02em] sm:text-[3.7rem] lg:text-[4.2rem]">
              Every car has a price.
              <br />
              Then it has{" "}
              <span className="italic text-gold">your</span> price.
            </h1>

            <p className="mt-6 max-w-xl text-[1.02rem] leading-relaxed text-cream-2">
              We collect real stock from verified dealers around Accra and publish the true asking
              price. Then we bargain on your behalf — name your budget, the site answers with a real
              number, and the dealer&apos;s phone only appears once a price is agreed.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/cars" className="btn btn-primary">
                Start bargaining
                <span aria-hidden="true">→</span>
              </Link>
              <Link href="#how" className="btn btn-ghost">
                How it works
              </Link>
            </div>

            <dl className="mt-11 grid max-w-lg grid-cols-3 gap-6 border-t border-line pt-6">
              <div>
                <dt className="text-[0.64rem] uppercase tracking-[0.14em] text-cream-3">Cars on the lot</dt>
                <dd className="mt-1 font-display text-2xl">{publicCars.length}</dd>
              </div>
              <div>
                <dt className="text-[0.64rem] uppercase tracking-[0.14em] text-cream-3">Dealers verified</dt>
                <dd className="mt-1 font-display text-2xl">{dealerById.size}</dd>
              </div>
              <div>
                <dt className="text-[0.64rem] uppercase tracking-[0.14em] text-cream-3">Room to move</dt>
                <dd className="mt-1 font-display text-2xl">
                  ~{avgGap}%<span className="ml-1 text-sm text-cream-3">avg</span>
                </dd>
              </div>
            </dl>
          </div>

          <HeroBargainDemo />
        </div>

        {/* promise ticker */}
        <div className="border-y border-line bg-ink-2/50">
          <div className="flex overflow-hidden py-3.5">
            <div className="ticker flex shrink-0 items-center gap-10 whitespace-nowrap pr-10 text-[0.7rem] uppercase tracking-[0.18em] text-cream-3">
              {Array.from({ length: 2 }).map((_, dup) => (
                <span key={dup} className="flex items-center gap-10">
                  {[
                    "Duty and customs checked",
                    "Logbook verified",
                    "Your mechanic welcome",
                    "No calls from dealers until you agree",
                    "Inspection before payment",
                    "Commission only when a car sells",
                  ].map((item) => (
                    <span key={item + dup} className="flex items-center gap-3">
                      <span className="h-1 w-1 rounded-full bg-gold/70" />
                      {item}
                    </span>
                  ))}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- how */}
      <section id="how" className="shell scroll-mt-24 py-20">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="eyebrow">How it works</p>
            <h2 className="mt-3 font-display text-[2.1rem] leading-tight sm:text-[2.6rem]">
              Three steps, and one of them is ours to do.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-cream-2">
            The dealer gives us a number he will actually take. We never publish it. That is the whole
            trick — and the reason the price you land on is one you cannot get by walking into the yard.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {[
            {
              n: "01",
              title: "Find your car",
              body: "Real photos, real mileage, real asking price. Every listing is collected from the dealer in person, with duty and logbook status noted.",
            },
            {
              n: "02",
              title: "Name your budget",
              body: "Not a lowball, not a wish. The number you can actually put down. The site answers with the dealer's position and then moves on it, round by round.",
            },
            {
              n: "03",
              title: "Meet the dealer",
              body: "Once a price is agreed, his number is released. Inspect, take it to your mechanic, then pay him directly. We take our commission from the sale, not from you.",
            },
          ].map((step) => (
            <div key={step.n} className="card p-6">
              <span className="font-display text-[1.6rem] text-gold/80">{step.n}</span>
              <h3 className="mt-4 font-display text-[1.45rem] text-cream">{step.title}</h3>
              <p className="mt-2.5 text-[0.9rem] leading-relaxed text-cream-2">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------------------------------------------------------------- lot */}
      <section className="shell py-8">
        <div className="flex items-end justify-between gap-6 border-b border-line pb-5">
          <div>
            <p className="eyebrow">On the lot</p>
            <h2 className="mt-2 font-display text-[2rem] leading-tight sm:text-[2.4rem]">
              Cars you can bargain on today
            </h2>
          </div>
          <Link href="/cars" className="btn btn-ghost !py-2.5 text-[0.8rem]">
            All {publicCars.length} cars
          </Link>
        </div>

        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((car) => (
            <CarCard key={car.id} car={car} />
          ))}
        </div>
      </section>

      {/* ---------------------------------------------------------------- the deal */}
      <section className="shell py-20">
        <div className="card relative overflow-hidden p-7 sm:p-12">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(216,167,87,0.12),transparent_70%)]" />
          <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-center">
            <div>
              <p className="eyebrow">The part nobody explains</p>
              <h2 className="mt-3 font-display text-[2rem] leading-tight sm:text-[2.5rem]">
                Why the asking price is not the price
              </h2>
              <p className="mt-4 max-w-xl text-[0.95rem] leading-relaxed text-cream-2">
                A dealer with a GHS 285,000 car usually has a private number he will accept, and
                it is not the number on the windscreen. Ours is written down and agreed before the car goes live. The site then
                concedes on a schedule, ends on that number, and stops. No endless haggling, no
                invented discounts.
              </p>
              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                {[
                  { k: "Biggest gap on the lot", v: cedi(biggestGap) },
                  { k: "Rounds the site will move", v: "3, then it stops" },
                  { k: "Cost to you to bargain", v: "Nothing" },
                ].map((s) => (
                  <div key={s.k} className="rounded-xl border border-line bg-ink/40 p-4">
                    <p className="text-[0.62rem] uppercase tracking-[0.14em] text-cream-3">{s.k}</p>
                    <p className="mt-1.5 text-[0.95rem] text-cream">{s.v}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-line bg-ink/50 p-5">
              <p className="text-[0.62rem] uppercase tracking-[0.16em] text-cream-3">
                A negotiation, in numbers
              </p>
              <div className="mt-4 space-y-3">
                {[
                  { l: "Dealer's asking price", v: "GHS 285,000", tone: "text-cream" },
                  { l: "Your first offer", v: "GHS 250,000", tone: "text-cream-2" },
                  { l: "Site counters", v: "GHS 271,500", tone: "text-cream" },
                  { l: "You counter", v: "GHS 261,000", tone: "text-cream-2" },
                  { l: "Agreed", v: "GHS 261,000", tone: "text-leaf" },
                ].map((row, i, arr) => (
                  <div
                    key={row.l}
                    className={`flex items-center justify-between gap-4 border-b border-line pb-2.5 ${
                      i === arr.length - 1 ? "border-transparent pb-0" : ""
                    }`}
                  >
                    <span className="text-[0.82rem] text-cream-3">{row.l}</span>
                    <span className={`tabular-nums text-[0.88rem] ${row.tone}`}>{row.v}</span>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-[0.72rem] leading-relaxed text-cream-3">
                The dealer&apos;s absolute floor never appears on this screen. It is the one number
                that stays between us and him.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- dealers */}
      <section className="border-y border-line bg-ink-2/40">
        <div className="shell grid gap-10 py-16 lg:grid-cols-[1fr_1fr] lg:items-center">
          <div>
            <p className="eyebrow">For dealers</p>
            <h2 className="mt-3 font-display text-[2rem] leading-tight sm:text-[2.5rem]">
              You keep your floor. We bring the buyer.
            </h2>
            <p className="mt-4 max-w-lg text-[0.95rem] leading-relaxed text-cream-2">
              Most dealers lose sales because a buyer never walks in. We do the walking — photos,
              specs, the questions, the haggling — and hand you a buyer who has already agreed to a
              number. You pay commission only when the car is sold, and your own price is never
              published.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/dealers" className="btn btn-primary">
                List a car with us
              </Link>
              <Link href="/dealers#terms" className="btn btn-ghost">
                See the terms
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { n: "8–12%", l: "Average room between asking price and a dealer's real floor" },
              { n: "3–5%", l: "Commission on the agreed price, paid by the dealer after the sale" },
              { n: "0", l: "Cost to list while we are onboarding the first yards" },
              { n: "48h", l: "How long a buyer's hold request stays open" },
            ].map((item) => (
              <div key={item.l} className="rounded-xl border border-line bg-ink/40 p-5">
                <p className="font-display text-[1.9rem] text-gold">{item.n}</p>
                <p className="mt-1.5 text-[0.8rem] leading-relaxed text-cream-2">{item.l}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- questions */}
      <section className="shell py-20">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="eyebrow">Straight answers</p>
            <h2 className="mt-3 font-display text-[2rem] leading-tight sm:text-[2.4rem]">
              The questions you should be asking
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-cream-2">
              If a car site cannot answer these, close the tab.
            </p>
          </div>

          <div className="divide-y divide-line border-y border-line">
            {[
              {
                q: "Is this just the dealer's price with extra steps?",
                a: "No. The dealer gives us two numbers before the car goes live: what he is asking, and the lowest price he will actually accept. Only the first one is published. The second one is what the bargaining engine is allowed to reach — and it never goes past it.",
              },
              {
                q: "Do you take my number and sell it to dealers?",
                a: "Your number is captured once, when you start a bargain, so the dealer can call you if you agree on a price. It is not published, not sold, and not shown to any dealer you did not reach a price with.",
              },
              {
                q: "What if the car is not what the listing says?",
                a: "Walk away. You inspect before you pay, and you can bring your own mechanic. If a car is materially not as described, we pull the dealer off the platform — the commission is worth less than the reputation.",
              },
              {
                q: "Who do I pay?",
                a: "The dealer, directly, after inspection. We do not hold your money. Our commission is taken from the dealer's side of the agreed price, which is why bargaining costs you nothing.",
              },
              {
                q: "Why can't I just call the dealer myself?",
                a: "You can — once he is willing to sell at a number you can afford. That is the point of the floor being private. Walking into a yard in Accra with no information is how buyers pay 10% over what the dealer would have taken.",
              },
            ].map((item) => (
              <details key={item.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-6 text-[0.98rem] text-cream marker:hidden">
                  {item.q}
                  <span className="mt-1 shrink-0 text-cream-3 transition-transform duration-200 group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 max-w-2xl pr-8 text-[0.9rem] leading-relaxed text-cream-2">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- close */}
      <section className="shell pb-8">
        <div className="relative overflow-hidden rounded-2xl border border-line bg-ink-2 px-7 py-14 text-center sm:px-16">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_120%_at_50%_0%,rgba(216,167,87,0.10),transparent_70%)]" />
          <p className="eyebrow">One number is all it takes</p>
          <h2 className="mx-auto mt-3 max-w-2xl font-display text-[2.2rem] leading-[1.05] sm:text-[3rem]">
            Tell the site what you can spend.
            <br />
            <span className="italic text-gold">See if the dealer blinks.</span>
          </h2>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/cars" className="btn btn-primary">
              Browse the lot
            </Link>
            <Link href="/dealers" className="btn btn-ghost">
              I have cars to sell
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
