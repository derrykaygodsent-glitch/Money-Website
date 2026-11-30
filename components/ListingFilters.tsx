"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

type Props = {
  makes: string[];
  bodies: string[];
  current: {
    make?: string;
    body?: string;
    max?: string;
    sort?: string;
  };
};

export default function ListingFilters({ makes, bodies, current }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function update(key: string, value: string) {
    const params = new URLSearchParams();
    const next = { ...current, [key]: value };
    Object.entries(next).forEach(([k, v]) => {
      if (v && v !== "all") params.set(k, v);
    });
    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `/cars?${qs}` : "/cars", { scroll: false });
    });
  }

  const active = Boolean(current.make || current.body || current.max);

  return (
    <div
      className={`flex flex-wrap items-center gap-2.5 border-y border-line py-4 transition-opacity ${
        pending ? "opacity-60" : ""
      }`}
    >
      <Select
        label="Make"
        value={current.make ?? "all"}
        onChange={(v) => update("make", v)}
        options={[["all", "Any make"], ...makes.map((m) => [m, m] as [string, string])]}
      />
      <Select
        label="Body"
        value={current.body ?? "all"}
        onChange={(v) => update("body", v)}
        options={[["all", "Any body"], ...bodies.map((b) => [b, b] as [string, string])]}
      />
      <Select
        label="Budget"
        value={current.max ?? "all"}
        onChange={(v) => update("max", v)}
        options={[
          ["all", "Any price"],
          ["120000", "Under GHS 120k"],
          ["180000", "Under GHS 180k"],
          ["250000", "Under GHS 250k"],
          ["400000", "Under GHS 400k"],
        ]}
      />

      <div className="ml-auto flex items-center gap-2.5">
        {active && (
          <button
            type="button"
            onClick={() => startTransition(() => router.push("/cars", { scroll: false }))}
            className="text-[0.76rem] text-cream-3 underline-offset-4 hover:text-cream hover:underline"
          >
            Clear
          </button>
        )}
        <Select
          label="Sort"
          value={current.sort ?? "price-asc"}
          onChange={(v) => update("sort", v)}
          options={[
            ["price-asc", "Lowest price"],
            ["price-desc", "Highest price"],
            ["year-desc", "Newest year"],
            ["mileage-asc", "Lowest mileage"],
          ]}
        />
      </div>
    </div>
  );
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: [string, string][];
}) {
  return (
    <label className="group relative flex items-center gap-2 rounded-full border border-line bg-ink-2 px-3.5 py-2 text-[0.8rem] text-cream-2 transition-colors hover:border-line-strong">
      <span className="text-[0.6rem] uppercase tracking-[0.14em] text-cream-3">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="cursor-pointer appearance-none bg-transparent pr-4 text-[0.8rem] text-cream outline-none"
      >
        {options.map(([v, l]) => (
          <option key={v} value={v} className="bg-ink-2 text-cream">
            {l}
          </option>
        ))}
      </select>
      <span className="pointer-events-none absolute right-3 text-[0.6rem] text-cream-3">▾</span>
    </label>
  );
}
