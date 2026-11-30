import Link from "next/link";
import Logo from "./Logo";
import { brand } from "@/lib/brand";
import { prettyPhone, whatsappLink } from "@/lib/format";

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-line bg-ink-2/60">
      <div className="shell grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream-2">
            We collect cars from verified dealers in {brand.city}, publish the real asking price,
            and do the bargaining for you. You only ever talk to the dealer once a price is agreed.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <a
              href={whatsappLink(brand.whatsapp, "Hi Kaa, I want to buy a car")}
              className="btn btn-ghost !py-2.5 text-[0.8rem]"
            >
              WhatsApp us
            </a>
            <a href={`mailto:${brand.email}`} className="btn btn-quiet !py-2.5 text-[0.8rem]">
              {brand.email}
            </a>
          </div>
        </div>

        <div>
          <p className="eyebrow">Buy</p>
          <ul className="mt-4 space-y-2.5 text-sm text-cream-2">
            <li><Link className="hover:text-cream" href="/cars">All cars</Link></li>
            <li><Link className="hover:text-cream" href="/cars?body=SUV">SUVs</Link></li>
            <li><Link className="hover:text-cream" href="/cars?body=Saloon">Saloons</Link></li>
            <li><Link className="hover:text-cream" href="/cars?max=150000">Under GHS 150k</Link></li>
          </ul>
        </div>

        <div>
          <p className="eyebrow">Sell</p>
          <ul className="mt-4 space-y-2.5 text-sm text-cream-2">
            <li><Link className="hover:text-cream" href="/dealers">List your car</Link></li>
            <li><Link className="hover:text-cream" href="/dealers#terms">Commission and terms</Link></li>
            <li><Link className="hover:text-cream" href="/#how">How bargaining works</Link></li>
          </ul>
        </div>

        <div>
          <p className="eyebrow">Talk</p>
          <ul className="mt-4 space-y-2.5 text-sm text-cream-2">
            <li>{prettyPhone(brand.phone)}</li>
            <li>{brand.email}</li>
            <li>{brand.city}, Ghana</li>
            <li><Link className="hover:text-cream" href="/admin">Dealer admin</Link></li>
          </ul>
        </div>
      </div>

      <div className="shell flex flex-col gap-3 border-t border-line py-6 text-[0.72rem] text-cream-3 sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} {brand.name} Motors. Every price on this site is quoted by the dealer and checked by us.</p>
        <p>Prices in Ghana cedis. Inspection before payment, always.</p>
      </div>
    </footer>
  );
}
