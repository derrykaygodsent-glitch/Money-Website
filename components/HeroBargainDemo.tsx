"use client";

import { useEffect, useState } from "react";
import { cedi } from "@/lib/format";

type Line = {
  from: "buyer" | "kaa";
  text: string;
  reveal?: boolean;
};

const LINES: Line[] = [
  { from: "kaa", text: "2016 C300 AMG Line. Asking GHS 285,000. The dealer will hear offers." },
  { from: "buyer", text: "I can do GHS 250,000." },
  { from: "kaa", text: "Below his floor. But I can get him to GHS 271,500." },
  { from: "buyer", text: "GHS 261,000 and I collect on Saturday." },
  { from: "kaa", text: "Deal at GHS 261,000. Releasing his contact now.", reveal: true },
];

export default function HeroBargainDemo() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setStep(LINES.length);
      return;
    }
    const delay = step === 0 ? 700 : step < LINES.length ? 1900 : 5200;
    const timer = setTimeout(() => {
      setStep((s) => (s >= LINES.length ? 0 : s + 1));
    }, delay);
    return () => clearTimeout(timer);
  }, [step]);

  const visible = LINES.slice(0, step);
  const dealDone = step >= LINES.length;

  return (
    <div className="relative">
      <div className="pointer-events-none absolute -inset-6 -z-10 rounded-[2rem] bg-[radial-gradient(60%_60%_at_70%_20%,rgba(216,167,87,0.13),transparent_70%)]" />

      <div className="overflow-hidden rounded-[1.4rem] border border-line bg-ink-2/90 shadow-[0_30px_80px_-40px_rgba(0,0,0,0.9)] backdrop-blur">
        {/* window bar */}
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-gold pulse-dot" />
            <span className="text-[0.68rem] uppercase tracking-[0.16em] text-cream-3">
              Live bargain
            </span>
          </div>
          <span className="text-[0.68rem] text-cream-3">East Legon · 92,000 km</span>
        </div>

        {/* car strip */}
        <div className="flex items-center gap-3 border-b border-line px-4 py-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/cars/mercedes-c300.jpg"
            alt="Mercedes-Benz C300 AMG Line"
            className="h-14 w-20 rounded-lg object-cover"
          />
          <div className="min-w-0">
            <p className="truncate text-[0.86rem] text-cream">Mercedes-Benz C300 AMG Line</p>
            <p className="text-[0.74rem] text-cream-3">
              Asking <span className="text-cream-2">GHS 285,000</span>
            </p>
          </div>
          <span className="ml-auto shrink-0 rounded-full border border-leaf/30 bg-leaf/10 px-2 py-1 text-[0.6rem] uppercase tracking-[0.12em] text-leaf">
            Verified
          </span>
        </div>

        {/* transcript */}
        <div className="flex min-h-[248px] flex-col gap-2.5 p-4">
          {visible.map((line, i) => (
            <div
              key={i}
              className={`rise flex ${line.from === "buyer" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={
                  line.from === "buyer"
                    ? "max-w-[82%] rounded-2xl rounded-br-md bg-gold px-3.5 py-2 text-[0.82rem] leading-snug text-ink"
                    : "max-w-[86%] rounded-2xl rounded-bl-md border border-line bg-ink-3 px-3.5 py-2 text-[0.82rem] leading-snug text-cream-2"
                }
              >
                {line.text}
              </div>
            </div>
          ))}

          {dealDone && (
            <div className="rise mt-1 rounded-xl border border-leaf/40 bg-leaf/10 p-3">
              <p className="text-[0.6rem] uppercase tracking-[0.14em] text-leaf">Contact released</p>
              <p className="mt-1 text-[0.84rem] text-cream">Kofi Mensah Autos · Spintex</p>
              <p className="text-[0.78rem] tabular-nums text-cream-2">024 400 0101</p>
            </div>
          )}

          {!dealDone && step > 0 && visible.length < LINES.length && (
            <div className="flex items-center gap-1.5 pl-1">
              {[0, 1, 2].map((d) => (
                <span
                  key={d}
                  className="h-1.5 w-1.5 rounded-full bg-cream-3"
                  style={{ opacity: 0.25 + d * 0.25 }}
                />
              ))}
            </div>
          )}
        </div>

        {/* footer */}
        <div className="flex items-center justify-between border-t border-line bg-ink/40 px-4 py-3 text-[0.7rem] text-cream-3">
          <span>Dealer floor stays sealed until a deal</span>
          <span className="tabular-nums text-cream-2">
            {dealDone ? cedi(261000) : "—"}
          </span>
        </div>
      </div>
    </div>
  );
}
