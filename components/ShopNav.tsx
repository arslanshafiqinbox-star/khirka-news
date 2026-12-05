"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BASKET_EVENT, basketCount, readBasket } from "@/lib/basket";

const control =
  "inline-flex h-11 items-center justify-center rounded-none border px-4 text-[13px] font-bold tracking-[0.12em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e9e5da]";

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
            ? `${control} border-[#A6342A] bg-[#A6342A] text-[#F4EFE4]`
            : `${control} border-[#5c5c5c] text-[#e9e5da] hover:border-[#9a9a9a] hover:bg-white/[0.04]`
        }
      >
        SHOP
      </Link>
      <Link
        href="/basket"
        className={`${control} border-[#5c5c5c] text-[#e9e5da] hover:border-[#9a9a9a] hover:bg-white/[0.04]`}
      >
        BASKET ({count})
      </Link>
    </>
  );
}
