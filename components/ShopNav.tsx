"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BASKET_EVENT, basketCount, readBasket } from "@/lib/basket";

const control =
  "h-11 items-center justify-center rounded-none border px-2.5 text-[11px] font-bold tracking-[0.1em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e9e5da] sm:px-4 sm:text-[13px] sm:tracking-[0.12em]";

export default function ShopNav() {
  const path = usePathname();
  const onShop = path.startsWith("/shop");
  const [count, setCount] = useState(0);

  useEffect(() => {
    function sync() {
      setCount(basketCount(readBasket()));
    }
    sync();
    window.addEventListener(BASKET_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(BASKET_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return (
    <>
      <Link
        href="/shop"
        className={
          onShop
            ? `hidden sm:inline-flex ${control} border-[#A6342A] bg-[#A6342A] text-[#F4EFE4]`
            : `hidden sm:inline-flex ${control} border-[#5c5c5c] text-[#e9e5da] hover:border-[#9a9a9a] hover:bg-white/[0.04]`
        }
      >
        Shop
      </Link>
      <Link
        href="/basket"
        aria-label={`Basket, ${count} items`}
        className={`inline-flex ${control} border-[#5c5c5c] text-[#e9e5da] hover:border-[#9a9a9a] hover:bg-white/[0.04]`}
      >
        <span className="sm:hidden">({count})</span>
        <span className="hidden sm:inline">Basket ({count})</span>
      </Link>
    </>
  );
}
