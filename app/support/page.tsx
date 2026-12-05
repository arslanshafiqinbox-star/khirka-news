import type { Metadata } from "next";
import BottomBar from "@/components/BottomBar";
import SectionNav from "@/components/SectionNav";
import SubscribeForms from "@/components/SubscribeForms";
import TopBar from "@/components/TopBar";
import { confirmDonationSession } from "@/lib/billing";
import { sessionUserId } from "@/lib/session";
import DonationBox from "./donate";

export const metadata: Metadata = {
  title: "Support — Khirka",
  description: "Give once, or subscribe for full access.",
};

const display =
  "font-[family-name:var(--font-anton)] font-normal uppercase tracking-[0.01em] leading-[0.9]";

const perks = [
  "Full access to every article",
  "Save articles to read later",
  "Comment and reply on articles",
  "Cancel any time",
];

export default async function SupportPage({
  searchParams,
}: {
  searchParams: Promise<{ cancelled?: string; donated?: string; session_id?: string }>;
}) {
  const params = await searchParams;
  const signedIn = Boolean(await sessionUserId());
  if (params.session_id) {
    try {
      await confirmDonationSession(params.session_id);
    } catch {
      // The webhook records the same paid checkout if this return misses it.
    }
  }

  return (
    <main className="flex min-h-dvh flex-1 flex-col bg-[#F4EFE4] text-[#0E0E0E]">
      <TopBar />
      <div className="px-5 pt-8 pb-24 sm:px-8 lg:px-10 lg:pt-10">
        <div className="grid grid-cols-1 items-start gap-x-8 gap-y-10 lg:grid-cols-[188px_minmax(0,1fr)] xl:grid-cols-[210px_minmax(0,1fr)] xl:gap-x-14">
          <SectionNav />
          <div className="min-w-0">
            <p className="text-[11px] font-medium tracking-[0.2em] text-[#A6342A] uppercase">Support</p>
            <h1 className={`${display} mt-3.5 mb-5 max-w-[16ch] text-[clamp(46px,6.4vw,88px)] leading-[0.88]`}>
              Support Khirka
            </h1>
            <p className="max-w-[42ch] font-[family-name:var(--font-fraunces)] text-[19px] text-[#0E0E0E]/70 italic">
              Give once, or subscribe for full access. Either way, you help keep the journal independent.
            </p>

            <div className="mt-10 grid items-stretch gap-10 lg:grid-cols-2">
              <DonationBox donated={params.donated === "1"} signedIn={signedIn} />
              <aside className="border-[1.5px] border-[#A6342A] bg-[#F4EFE4] px-7 py-8 shadow-[10px_10px_0_#E3DAC7] sm:px-8">
                <h2 className={`${display} text-[28px]`}>Digital</h2>
                <p className="mt-2 text-[14px] font-semibold tracking-[0.06em] text-[#A6342A]">£5 / month</p>
                <ul className="mt-4 text-[14px] text-[#0E0E0E]/70">
                  {perks.map((perk) => (
                    <li key={perk} className="border-b border-[#0E0E0E]/15 py-2.5">
                      {perk}
                    </li>
                  ))}
                </ul>
                <a
                  href="#subscribe"
                  className="mt-6 block bg-[#0E0E0E] px-6 py-3.5 text-center text-[12px] font-semibold tracking-[0.16em] text-[#F4EFE4] uppercase hover:bg-[#A6342A]"
                >
                  Subscribe
                </a>
              </aside>
            </div>

            <div id="subscribe" className="mt-14 border-t border-[#0E0E0E]/30 pt-12">
              <SubscribeForms cancelled={params.cancelled === "1"} />
            </div>
          </div>
        </div>
      </div>
      <BottomBar />
    </main>
  );
}
