import Link from "next/link";
import { Heart } from "lucide-react";
import { SectionMenu } from "@/components/SectionNav";
import ShopNav from "@/components/ShopNav";
import { sessionUserId } from "@/lib/session";

const control =
  "inline-flex h-11 items-center justify-center rounded-none border border-[#5c5c5c] text-[13px] font-bold tracking-[0.12em] text-[#e9e5da] transition-colors hover:border-[#9a9a9a] hover:bg-white/[0.04] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e9e5da]";

export default async function TopBar() {
  const signedIn = Boolean(await sessionUserId());
  return (
    <header id="top" className="sticky top-0 z-50 bg-[#131313]">
      <div className="flex h-[72px] items-center justify-between gap-2 px-4 sm:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[#e9e5da] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e9e5da]"
        >
          <Mark />
          <span className="text-[16px] font-extrabold leading-none tracking-[0.14em] sm:text-[18px]">
            KHIRKA
          </span>
        </Link>

        <nav aria-label="Account" className="flex items-center gap-1.5 sm:gap-2.5">
          <Link
            href="/support"
            aria-label="Support"
            className={`${control} w-11`}
          >
            <Heart className="size-[18px]" strokeWidth={2.25} aria-hidden />
          </Link>
          <ShopNav />
          <Link href={signedIn ? "/account" : "/sign-in"} className={`${control} px-2.5 text-[11px] sm:px-4 sm:text-[13px]`}>
            {signedIn ? "ACCOUNT" : "SIGN IN"}
          </Link>
          <SectionMenu />
        </nav>
      </div>
    </header>
  );
}

function Mark() {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      className="size-4 shrink-0 text-[#c4473a]"
    >
      <path
        fill="currentColor"
        d="M7.15 0h1.7v5.15l4.05-4.05 1.2 1.2-4.05 4.05H16v1.7h-5.95l4.05 4.05-1.2 1.2-4.05-4.05V16h-1.7v-5.95L3.1 14.3l-1.2-1.2 4.05-4.05H0v-1.7h5.95L1.9 2.3l1.2-1.2 4.05 4.05V0z"
      />
    </svg>
  );
}
