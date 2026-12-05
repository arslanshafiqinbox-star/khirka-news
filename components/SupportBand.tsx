"use client";

import Link from "next/link";
import { useState } from "react";

const display =
  "font-[family-name:var(--font-anton)] font-normal uppercase tracking-[0.01em] leading-[0.95]";

const AMOUNTS = [5, 15, 50] as const;

const panel =
  "border border-[#0E0E0E] bg-[#F4EFE4] p-7 shadow-[10px_10px_0_#E3DAC7] transition-transform duration-300 ease-[cubic-bezier(0.3,1.6,0.5,1)] hover:-translate-x-1 hover:-translate-y-1 hover:shadow-[14px_14px_0_#A6342A] motion-reduce:transition-none motion-reduce:hover:transform-none";

export default function SupportBand() {
  const [amount, setAmount] = useState<number | "other">(15);
  const [custom, setCustom] = useState("");

  return (
    <section aria-label="Support Khirka" className="pt-16 pb-6">
      <blockquote className="mx-auto max-w-[40rem] text-center font-[family-name:var(--font-hero-serif)] text-[20px] leading-snug font-normal italic text-[#0E0E0E] sm:text-[22px]">
        If you value what we do, please consider supporting Khirka. Your
        contribution gives us the freedom to pursue stories that matter.
      </blockquote>

      <div className="mt-9 grid items-stretch gap-8 md:grid-cols-2 md:gap-10">
        <div className={panel}>
          <h2 className={`${display} text-[26px]`}>Make a donation</h2>
          <div className="mt-4 grid grid-cols-4 gap-2.5" role="group" aria-label="Donation amount">
            {AMOUNTS.map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={amount === value}
                onClick={() => setAmount(value)}
                className={amountClass(amount === value)}
              >
                £{value}
              </button>
            ))}
            <button
              type="button"
              aria-pressed={amount === "other"}
              onClick={() => setAmount("other")}
              className={amountClass(amount === "other")}
            >
              Other
            </button>
          </div>
          {amount === "other" ? (
            <label className="mt-3 flex items-center gap-3 text-[12px] text-[#0E0E0E]/70">
              <span className="shrink-0">Enter amount (£)</span>
              <input
                type="number"
                min={1}
                step={1}
                inputMode="numeric"
                value={custom}
                onChange={(event) => setCustom(event.target.value)}
                placeholder="e.g. 25"
                className="w-full border border-[#0E0E0E]/20 bg-transparent px-3 py-2 text-[14px] text-[#0E0E0E] outline-none focus:border-[#0E0E0E]"
              />
            </label>
          ) : null}
          <button
            type="button"
            className="mt-4 w-full bg-[#0E0E0E] py-3.5 text-[12px] font-semibold tracking-[0.16em] text-[#F4EFE4] uppercase"
          >
            Donate
          </button>
        </div>

        <div className={panel}>
          <h2 className={`${display} text-[26px]`}>Subscribe</h2>
          <p className="mt-4 text-[13px] font-semibold text-[#A6342A]">Digital · £5 / month</p>
          <ul className="mt-3 text-[14px] text-[#0E0E0E]/75">
            <li className="border-b border-[#0E0E0E]/15 py-2.5">Full access to every article</li>
            <li className="py-2.5">Save articles and comment</li>
          </ul>
          <Link
            href="/support"
            className="mt-4 block bg-[#0E0E0E] py-3.5 text-center text-[12px] font-semibold tracking-[0.16em] text-[#F4EFE4] uppercase"
          >
            Subscribe
          </Link>
        </div>
      </div>
    </section>
  );
}

function amountClass(selected: boolean) {
  return `border py-3 text-[13px] font-semibold tracking-[0.08em] uppercase ${
    selected
      ? "border-[#A6342A] bg-[#A6342A]/10 text-[#A6342A]"
      : "border-[#0E0E0E]/20 text-[#0E0E0E]/70 hover:border-[#0E0E0E]"
  }`;
}
