"use client";

import Link from "next/link";
import { useState } from "react";
import { saveListingAction } from "@/app/admin/actions";
import { buyerFloor, hasRoomToBargain } from "@/lib/negotiate";
import { cedi } from "@/lib/format";
import type { Dealer, Listing } from "@/lib/types";

type Props = {
  dealers: Dealer[];
  listing?: Listing;
};

export default function ListingForm({ dealers, listing }: Props) {
  const [ask, setAsk] = useState(String(listing?.askPrice ?? ""));
  const [net, setNet] = useState(String(listing?.dealerNetFloor ?? ""));
  const [pct, setPct] = useState(String(listing?.commissionPct ?? 4));

  const askNum = Number(ask) || 0;
  const netNum = Number(net) || 0;
  const pctNum = Number(pct) || 0;
  const floor = netNum > 0 ? buyerFloor(netNum, pctNum) : 0;
  const commissionAtFloor = Math.round((floor * pctNum) / 100);
  const room = askNum > 0 && floor > 0 ? askNum - floor : 0;
  const negotiable = askNum > 0 && floor > 0 && hasRoomToBargain(askNum, floor);

  return (
    <form action={saveListingAction} className="space-y-6">
      {listing && <input type="hidden" name="id" value={listing.id} />}

      <section className="rounded-xl border border-line bg-ink-2 p-5">
        <h2 className="text-[0.92rem] text-cream">The car</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Listing title" wide>
            <input name="title" defaultValue={listing?.title} className="input" placeholder="Mercedes-Benz C300 AMG Line" required />
          </Field>
          <Field label="Make">
            <input name="make" defaultValue={listing?.make} className="input" placeholder="Mercedes-Benz" required />
          </Field>
          <Field label="Model">
            <input name="model" defaultValue={listing?.model} className="input" placeholder="C300" required />
          </Field>
          <Field label="Trim">
            <input name="trim" defaultValue={listing?.trim} className="input" placeholder="AMG Line" />
          </Field>
          <Field label="Year">
            <input name="year" type="number" defaultValue={listing?.year ?? 2018} className="input" required />
          </Field>
          <Field label="Mileage (km)">
            <input name="mileageKm" type="number" defaultValue={listing?.mileageKm ?? 0} className="input" />
          </Field>
          <Field label="Body type">
            <select name="bodyType" defaultValue={listing?.bodyType ?? "Saloon"} className="input">
              {["Saloon", "SUV", "Pickup", "Hatchback", "Coupe", "Bus", "Van"].map((b) => (
                <option key={b} value={b} className="bg-ink-2">{b}</option>
              ))}
            </select>
          </Field>
          <Field label="Transmission">
            <select name="transmission" defaultValue={listing?.transmission ?? "Automatic"} className="input">
              {["Automatic", "Manual"].map((t) => (
                <option key={t} value={t} className="bg-ink-2">{t}</option>
              ))}
            </select>
          </Field>
          <Field label="Fuel">
            <select name="fuel" defaultValue={listing?.fuel ?? "Petrol"} className="input">
              {["Petrol", "Diesel", "Hybrid", "Electric"].map((f) => (
                <option key={f} value={f} className="bg-ink-2">{f}</option>
              ))}
            </select>
          </Field>
          <Field label="Engine">
            <input name="engine" defaultValue={listing?.engine} className="input" placeholder="2.0L turbo" />
          </Field>
          <Field label="Colour">
            <input name="color" defaultValue={listing?.color} className="input" placeholder="Black" />
          </Field>
          <Field label="Condition">
            <select name="condition" defaultValue={listing?.condition ?? "Locally used"} className="input">
              {["Locally used", "Foreign used", "Brand new"].map((c) => (
                <option key={c} value={c} className="bg-ink-2">{c}</option>
              ))}
            </select>
          </Field>
          <Field label="Area">
            <input name="location" defaultValue={listing?.location} className="input" placeholder="East Legon" />
          </Field>
          <Field label="Dealer">
            <select name="dealerId" defaultValue={listing?.dealerId ?? dealers[0]?.id} className="input" required>
              {dealers.map((d) => (
                <option key={d.id} value={d.id} className="bg-ink-2">
                  {d.name} · {d.area}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Status">
            <select name="status" defaultValue={listing?.status ?? "available"} className="input">
              {["available", "reserved", "sold"].map((s) => (
                <option key={s} value={s} className="bg-ink-2 capitalize">{s}</option>
              ))}
            </select>
          </Field>
        </div>
      </section>

      <section className="rounded-xl border border-line bg-ink-2 p-5">
        <h2 className="text-[0.92rem] text-cream">The money</h2>
        <p className="mt-1 text-[0.78rem] text-cream-3">
          Ask price is public. The dealer&apos;s net is private, and the bargaining floor is worked out
          from it so your commission is always covered.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <Field label="Asking price (GHS)">
            <input
              name="askPrice"
              type="number"
              value={ask}
              onChange={(e) => setAsk(e.target.value)}
              className="input"
              required
            />
          </Field>
          <Field label="Dealer's lowest, net (GHS)">
            <input
              name="dealerNetFloor"
              type="number"
              value={net}
              onChange={(e) => setNet(e.target.value)}
              className="input"
              required
            />
          </Field>
          <Field label="Commission %">
            <input
              name="commissionPct"
              type="number"
              step="0.5"
              value={pct}
              onChange={(e) => setPct(e.target.value)}
              className="input"
            />
          </Field>
        </div>

        <div className="mt-4 grid gap-3 rounded-lg border border-line bg-ink/50 p-4 text-[0.8rem] sm:grid-cols-4">
          <div>
            <p className="text-[0.6rem] uppercase tracking-[0.14em] text-cream-3">Buyer floor</p>
            <p className="mt-1 tabular-nums text-cream">{floor ? cedi(floor) : "—"}</p>
          </div>
          <div>
            <p className="text-[0.6rem] uppercase tracking-[0.14em] text-cream-3">Your cut at floor</p>
            <p className="mt-1 tabular-nums text-gold">{floor ? cedi(commissionAtFloor) : "—"}</p>
          </div>
          <div>
            <p className="text-[0.6rem] uppercase tracking-[0.14em] text-cream-3">Room to move</p>
            <p className="mt-1 tabular-nums text-cream">{room > 0 ? cedi(room) : "—"}</p>
          </div>
          <div>
            <p className="text-[0.6rem] uppercase tracking-[0.14em] text-cream-3">Bargaining</p>
            <p className={`mt-1 ${negotiable ? "text-leaf" : "text-clay"}`}>
              {askNum === 0 ? "—" : negotiable ? "Open" : "Firm price"}
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-line bg-ink-2 p-5">
        <h2 className="text-[0.92rem] text-cream">The story</h2>
        <div className="mt-4 grid gap-4">
          <Field label="Description (what a buyer should know, including faults)">
            <textarea
              name="description"
              defaultValue={listing?.description}
              rows={4}
              className="input"
              placeholder="One owner since 2019, serviced at…"
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Features — one per line">
              <textarea
                name="features"
                defaultValue={listing?.features.join("\n")}
                rows={6}
                className="input"
                placeholder={"Leather seats\nReverse camera"}
              />
            </Field>
            <Field label="Photos — one path or URL per line">
              <textarea
                name="images"
                defaultValue={listing?.images.join("\n")}
                rows={6}
                className="input"
                placeholder="/cars/my-car.jpg"
              />
            </Field>
          </div>
          <label className="flex items-center gap-2.5 text-[0.85rem] text-cream-2">
            <input
              type="checkbox"
              name="verified"
              defaultChecked={listing?.verified ?? true}
              className="h-4 w-4 accent-[#D8A757]"
            />
            Dealer and car checked in person
          </label>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="btn btn-primary">
          {listing ? "Save changes" : "Put the car on the lot"}
        </button>
        <Link href="/admin/listings" className="btn btn-ghost">
          Cancel
        </Link>
      </div>

      {listing && (
        <div className="border-t border-line pt-4">
          <p className="text-[0.72rem] text-cream-3">
            Removing a listing takes it off the site immediately. Deals already agreed stay in the
            books.
          </p>
        </div>
      )}
    </form>
  );
}

function Field({
  label,
  children,
  wide,
}: {
  label: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <label className={`block ${wide ? "sm:col-span-2 lg:col-span-3" : ""}`}>
      <span className="eyebrow">{label}</span>
      <div className="mt-1.5">{children}</div>
    </label>
  );
}
