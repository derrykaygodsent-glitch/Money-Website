"use client";

import { useState, useTransition } from "react";
import { applyToList } from "@/app/actions/dealer";

export default function DealerForm() {
  const [pending, startTransition] = useTransition();
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    dealerName: "",
    contactName: "",
    phone: "",
    area: "",
    stockCount: "5",
    notes: "",
  });

  function set(key: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await applyToList(form);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setDone(true);
    });
  }

  if (done) {
    return (
      <div className="rounded-2xl border border-leaf/40 bg-leaf/[0.08] p-7">
        <p className="text-[0.62rem] uppercase tracking-[0.16em] text-leaf">Received</p>
        <p className="mt-2 font-display text-[1.7rem] leading-tight">
          We&apos;ll call you within a day.
        </p>
        <p className="mt-2 text-[0.9rem] leading-relaxed text-cream-2">
          Next step is a short visit to the yard: we photograph three or four cars, agree the asking
          price and your private floor on each one, and sign the commission note. Nothing goes live
          until you have seen exactly what we will publish.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-2xl border border-line bg-ink-2 p-6 sm:p-7">
      <h3 className="font-display text-[1.6rem] leading-tight">List your stock</h3>
      <p className="mt-1.5 text-[0.85rem] text-cream-2">
        Free while we are onboarding the first yards. No fee until a car sells.
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Field label="Yard / business name">
          <input
            className="input"
            value={form.dealerName}
            onChange={(e) => set("dealerName", e.target.value)}
            placeholder="Mensah Autos"
            required
          />
        </Field>
        <Field label="Who do we ask for">
          <input
            className="input"
            value={form.contactName}
            onChange={(e) => set("contactName", e.target.value)}
            placeholder="Kofi"
            required
          />
        </Field>
        <Field label="Phone / WhatsApp">
          <input
            className="input"
            value={form.phone}
            onChange={(e) => set("phone", e.target.value)}
            placeholder="024 000 0000"
            inputMode="tel"
            required
          />
        </Field>
        <Field label="Area">
          <input
            className="input"
            value={form.area}
            onChange={(e) => set("area", e.target.value)}
            placeholder="Spintex"
            required
          />
        </Field>
        <Field label="Cars you can list now">
          <input
            className="input"
            value={form.stockCount}
            onChange={(e) => set("stockCount", e.target.value.replace(/[^\d]/g, ""))}
            inputMode="numeric"
          />
        </Field>
        <Field label="Anything we should know">
          <input
            className="input"
            value={form.notes}
            onChange={(e) => set("notes", e.target.value)}
            placeholder="Mostly Toyotas, duty paid"
          />
        </Field>
      </div>

      {error && <p className="mt-4 text-[0.85rem] text-clay">{error}</p>}

      <button type="submit" className="btn btn-primary mt-5 w-full" disabled={pending}>
        {pending ? "Sending…" : "Request a visit"}
      </button>
      <p className="mt-3 text-[0.72rem] text-cream-3">
        We never publish your private floor. That number stays between us.
      </p>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="eyebrow">{label}</span>
      <div className="mt-2">{children}</div>
    </label>
  );
}
