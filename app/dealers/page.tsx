import type { Metadata } from "next";
import Link from "next/link";
import DealerForm from "@/components/DealerForm";
import { listDealers } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "For dealers",
  description:
    "List your cars with Kaa. We bring the buyer, do the haggling, and you pay commission only when the car sells. Your private floor is never published.",
};

export default async function DealersPage() {
  const dealers = await listDealers();

  return (
    <div className="shell py-14">
      <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
        <div>
          <p className="eyebrow">For dealers</p>
          <h1 className="mt-3 max-w-2xl font-display text-[2.7rem] leading-[0.98] sm:text-[3.6rem]">
            You keep your floor.
            <br />
            <span className="italic text-gold">We bring the buyer.</span>
          </h1>
          <p className="mt-5 max-w-xl text-[1rem] leading-relaxed text-cream-2">
            Every dealer in Accra has the same problem: the car is good, the price is fair, and nobody
            walks in. We do the walking. Photos, specs, tyre-kickers, the haggling — all of it — and
            what lands at your gate is a buyer who has already agreed to a number you approved
            beforehand.
          </p>

          <div className="mt-9 grid gap-4 sm:grid-cols-3">
            {[
              ["3–5%", "Commission on the agreed price, paid after the car sells"],
              ["GHS 0", "Listing fee while we onboard the first yards"],
              ["30 days", "Your exclusive window on every buyer we send"],
            ].map(([big, small]) => (
              <div key={small} className="rounded-xl border border-line bg-ink-2 p-4">
                <p className="font-display text-[1.7rem] text-gold">{big}</p>
                <p className="mt-1 text-[0.78rem] leading-relaxed text-cream-2">{small}</p>
              </div>
            ))}
          </div>

          <div className="mt-12">
            <h2 className="font-display text-[1.8rem]">What we actually do</h2>
            <div className="mt-5 space-y-5">
              {[
                [
                  "We come to the yard.",
                  "We photograph the car properly, read the odometer, note the condition, and check the paperwork. You do not prepare anything.",
                ],
                [
                  "We agree two numbers, in writing.",
                  "The asking price the public will see, and the lowest price you will actually accept. The second one never appears on the site.",
                ],
                [
                  "We run the negotiation.",
                  "Buyers name a budget. The site moves toward your floor in three steps and stops there. You approve the floor, we never go under it.",
                ],
                [
                  "You close the sale.",
                  "The buyer calls you once a price is agreed, inspects, and pays you directly. We invoice commission from the agreed price after the sale.",
                ],
              ].map(([title, body], i) => (
                <div key={title} className="flex gap-4">
                  <span className="mt-0.5 font-display text-[1.2rem] text-gold/70">
                    0{i + 1}
                  </span>
                  <div>
                    <p className="text-[0.98rem] text-cream">{title}</p>
                    <p className="mt-1 max-w-xl text-[0.88rem] leading-relaxed text-cream-2">{body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div id="terms" className="mt-12 scroll-mt-24 rounded-2xl border border-line bg-ink-2 p-6">
            <h2 className="font-display text-[1.6rem]">The terms, plainly</h2>
            <ul className="mt-4 space-y-3 text-[0.88rem] leading-relaxed text-cream-2">
              <li className="flex gap-2.5">
                <span className="text-leaf">✓</span>
                One page per dealer. Floor price, asking price, commission percentage, payout day.
                Signed before anything is listed.
              </li>
              <li className="flex gap-2.5">
                <span className="text-leaf">✓</span>
                Commission is a percentage of the agreed price, invoiced after the car is sold and
                paid by MoMo or bank transfer within 48 hours of the sale.
              </li>
              <li className="flex gap-2.5">
                <span className="text-leaf">✓</span>
                Buyers we send you are ours for 30 days. If you sell to one of them directly, the
                commission still stands — that is the whole point of the floor being private.
              </li>
              <li className="flex gap-2.5">
                <span className="text-leaf">✓</span>
                We never hold the buyer&apos;s money. They pay you, after inspection, at your yard.
              </li>
              <li className="flex gap-2.5">
                <span className="text-leaf">✓</span>
                If a car is not as described, we pull the listing and you come off the platform.
                Reputation is the product.
              </li>
            </ul>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-ink-2/60 p-5">
            <p className="text-[0.85rem] text-cream-2">
              {dealers.length} yards already listed · {dealers.filter((d) => d.verified).length} verified
            </p>
            <Link href="/cars" className="ml-auto text-[0.82rem] text-cream-2 hover:text-cream">
              See how your cars would look →
            </Link>
          </div>
        </div>

        <div className="lg:sticky lg:top-24">
          <DealerForm />
          <div className="mt-4 rounded-xl border border-line bg-ink/40 p-4 text-[0.76rem] leading-relaxed text-cream-3">
            <p className="text-cream-2">Coming next</p>
            <p className="mt-1">
              Self-serve dealer accounts: you add your own cars, set your own floor, and see every
              buyer who bargained on them. Paid monthly listing, no commission. Ask us about the
              pilot.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
