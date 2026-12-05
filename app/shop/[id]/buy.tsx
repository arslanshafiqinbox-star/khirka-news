"use client";

import Link from "next/link";
import { useState } from "react";
import { addToBasket } from "@/lib/basket";

export default function AddToBasket({
  product,
}: {
  product: { id: string; title: string; price: number };
}) {
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  return (
    <div className="mt-7">
      <div className="flex items-center gap-4">
        <div className="flex items-center border border-[#0E0E0E]">
          <button
            type="button"
            aria-label="Decrease quantity"
            className="h-[38px] w-9 text-[16px] hover:bg-[#0E0E0E] hover:text-[#F4EFE4]"
            onClick={() => {
              setQty((current) => Math.max(1, current - 1));
              setAdded(false);
            }}
          >
            −
          </button>
          <span className="w-8 text-center text-[14px]">{qty}</span>
          <button
            type="button"
            aria-label="Increase quantity"
            className="h-[38px] w-9 text-[16px] hover:bg-[#0E0E0E] hover:text-[#F4EFE4]"
            onClick={() => {
              setQty((current) => current + 1);
              setAdded(false);
            }}
          >
            +
          </button>
        </div>
        <button
          type="button"
          className="bg-[#0E0E0E] px-5 py-3 text-[11.5px] font-semibold tracking-[0.16em] text-[#F4EFE4] uppercase"
          onClick={() => {
            addToBasket(product, qty);
            setAdded(true);
          }}
        >
          Add to basket
        </button>
      </div>
      {added ? (
        <p className="mt-4 text-[14px] text-[#0E0E0E]/70">
          Added to your basket.{" "}
          <Link href="/basket" className="underline">
            View basket
          </Link>
        </p>
      ) : null}
    </div>
  );
}
