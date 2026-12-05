import type { Metadata } from "next";
import BottomBar from "@/components/BottomBar";
import SectionNav from "@/components/SectionNav";
import TopBar from "@/components/TopBar";
import BasketView from "./view";

export const metadata: Metadata = {
  title: "Basket — Khirka",
};

const display =
  "font-[family-name:var(--font-anton)] font-normal uppercase tracking-[0.01em] leading-[0.9]";

export default function BasketPage() {
  return (
    <main className="flex min-h-dvh flex-1 flex-col bg-[#F4EFE4] text-[#0E0E0E]">
      <TopBar />
      <div className="px-5 pt-8 pb-24 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 items-start gap-x-8 gap-y-10 lg:grid-cols-[188px_minmax(0,1fr)] xl:grid-cols-[210px_minmax(0,1fr)] xl:gap-x-14">
          <SectionNav />
          <div className="min-w-0">
            <h1 className={`${display} text-[clamp(46px,6vw,72px)] leading-[0.88]`}>Basket</h1>
            <BasketView />
          </div>
        </div>
      </div>
      <BottomBar />
    </main>
  );
}
