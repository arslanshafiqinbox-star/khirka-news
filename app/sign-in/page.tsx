import type { Metadata } from "next";
import { redirect } from "next/navigation";
import BottomBar from "@/components/BottomBar";
import SectionNav from "@/components/SectionNav";
import SignInForm from "@/components/SignInForm";
import TopBar from "@/components/TopBar";
import { sessionUserId } from "@/lib/session";

export const metadata: Metadata = {
  title: "Sign in — Khirka",
  description: "Access your saved articles, comments and subscription.",
};

const display =
  "font-[family-name:var(--font-anton)] font-normal uppercase tracking-[0.01em] leading-[0.9]";
const kicker =
  "text-[11px] font-semibold tracking-[0.14em] text-[#A6342A] uppercase";

export default async function SignInPage() {
  if (await sessionUserId()) redirect("/account");
  return (
    <main className="flex min-h-dvh flex-1 flex-col bg-[#F4EFE4] text-[#0E0E0E]">
      <TopBar />
      <div className="px-5 pt-8 pb-24 sm:px-8 lg:px-10 lg:pt-10">
        <div className="grid grid-cols-1 items-start gap-x-8 gap-y-10 lg:grid-cols-[188px_minmax(0,1fr)] xl:grid-cols-[210px_minmax(0,1fr)] xl:gap-x-14">
          <SectionNav />
          <div className="min-w-0">
            <p className={kicker}>Sign in</p>
            <h1
              aria-label="Sign in to Khirka"
              className={`${display} mt-3 text-[clamp(2.6rem,5.4vw,5.15rem)]`}
            >
              <HoverLine text="Sign in to Khirka" />
            </h1>
            <p className="mt-5 max-w-[42ch] font-[family-name:var(--font-hero-serif)] text-[18px] leading-snug font-normal italic text-[#0E0E0E]/75 sm:text-[19px]">
              Access your saved articles, comments and subscription.
            </p>
            <SignInForm />
          </div>
        </div>
      </div>
      <BottomBar />
    </main>
  );
}

function HoverLine({ text }: { text: string }) {
  return (
    <span className="block">
      {text.split("").map((letter, index) =>
        letter === " " ? (
          <span key={index}> </span>
        ) : (
          <span
            key={index}
            className="inline-block transition-colors duration-200 hover:text-[#A6342A]"
          >
            {letter}
          </span>
        ),
      )}
    </span>
  );
}
