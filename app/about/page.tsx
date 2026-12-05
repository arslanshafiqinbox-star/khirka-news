import type { Metadata } from "next";
import Link from "next/link";
import BottomBar from "@/components/BottomBar";
import SectionNav from "@/components/SectionNav";
import TopBar from "@/components/TopBar";

export const metadata: Metadata = {
  title: "About — Khirka",
  description: "A khirka is a cloak given by a Sufi master to a student as a symbol of the tradition and knowledge entrusted to them.",
};

const display =
  "font-[family-name:var(--font-anton)] font-normal uppercase tracking-[0.01em] leading-[0.9]";

const masthead = [
  ["Editor", "Yusuf Hartley"],
  ["Deputy Editor", "Layla Marsh"],
  ["Culture Editor", "Farah Whitcombe"],
  ["Heritage Editor", "Theo Ransome"],
  ["Books Editor", "Sasha Lindqvist"],
  ["Stewardship Editor", "Naomi Castellan"],
];

export default function AboutPage() {
  return (
    <main className="flex min-h-dvh flex-1 flex-col bg-[#F4EFE4] text-[#0E0E0E]">
      <TopBar />
      <div className="px-5 pt-8 pb-24 sm:px-8 lg:px-10 lg:pt-10">
        <div className="grid grid-cols-1 items-start gap-x-8 gap-y-10 lg:grid-cols-[188px_minmax(0,1fr)] xl:grid-cols-[210px_minmax(0,1fr)] xl:gap-x-14">
          <SectionNav />
          <div className="min-w-0 max-w-[700px]">
            <p className="text-[11px] font-medium tracking-[0.2em] text-[#A6342A] uppercase">About</p>
            <h1 className={`${display} mt-3 max-w-[14ch] text-[clamp(42px,6vw,72px)] leading-[0.9]`}>
              Tradition and knowledge entrusted
            </h1>
            <p className="mt-5 max-w-[46ch] font-[family-name:var(--font-fraunces)] text-[18px] leading-snug text-[#0E0E0E]/75 italic">
              A khirka is a cloak given by a Sufi master to a student as a symbol of the tradition and knowledge entrusted to them. Founded in 2026, this journal takes its name from that tradition: as a reminder of what has been entrusted to us, and of our responsibility to carry it forward.
            </p>
            <p className="mt-8 text-[17px] leading-relaxed text-[#0E0E0E]/75">
              Khirka explores the ideas, histories, institutions and experiences through which we come to understand our place in the world. It is a place for reflection on culture, society, politics, economics, faith and belonging, and for considering how we might live together with greater understanding, generosity and purpose.
            </p>
            <h2 className={`${display} mt-12 border-b border-[#0E0E0E] pb-3 text-[28px]`}>The Masthead</h2>
            <dl className="mt-2 grid sm:grid-cols-2 sm:gap-x-10">
              {masthead.map(([role, name]) => (
                <div key={role} className="border-b border-[#0E0E0E]/15 py-3.5">
                  <dt className="text-[11.5px] tracking-[0.06em] text-[#A6342A] uppercase">{role}</dt>
                  <dd className="mt-1 font-[family-name:var(--font-fraunces)] text-[17px] font-bold">{name}</dd>
                </div>
              ))}
            </dl>
            <a
              href="mailto:hello@khirka.com"
              className="mt-8 inline-block bg-[#0E0E0E] px-5 py-3 text-[12px] font-semibold tracking-[0.14em] text-[#F4EFE4] uppercase hover:bg-[#A6342A]"
            >
              Get in touch
            </a>
            <p className="mt-4 text-[14px] text-[#0E0E0E]/60">
              Or read the <Link href="/privacy" className="underline">privacy and terms</Link>.
            </p>
          </div>
        </div>
      </div>
      <BottomBar />
    </main>
  );
}
