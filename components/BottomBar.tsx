import Link from "next/link";
import KhirkaWordmark from "@/components/KhirkaWordmark";
import NewsletterForm from "@/components/NewsletterForm";

const anton = "font-[family-name:var(--font-anton)] font-normal";
const footerLink = "transition-colors hover:text-[#f0ece2]";

export default function BottomBar() {
  return (
    <footer className="relative z-20 bg-[#131313] px-5 py-10 text-[#f0ece2] subpixel-antialiased md:h-screen md:px-0 md:py-0">
      <div className="flex flex-col gap-4 md:absolute md:top-[7%] md:right-[12%] md:left-[12%] md:flex-row md:items-center md:justify-between md:gap-8 lg:right-[17%] lg:left-[17%]">
        <div>
          <h2 className={`${anton} m-0 text-[2rem] leading-none tracking-normal uppercase md:text-[2.5rem]`}>
            Newsletter
          </h2>
          <p className="mt-2 text-[16px] leading-snug tracking-normal text-[#f0ece2]/85">
            New pieces and events, sent occasionally.
          </p>
        </div>
        <NewsletterForm />
      </div>

      <KhirkaWordmark />
      <p
        lang="ar"
        className="relative mt-4 text-center font-[family-name:var(--font-arabic)] text-[clamp(2.75rem,16vw,4.5rem)] leading-none font-semibold text-[#a33b32] md:absolute md:top-[62%] md:right-0 md:left-0 md:mt-0 md:text-[min(16vw,18vh)]"
      >
        خرقة
      </p>

      <div className="relative mt-8 md:absolute md:right-[12%] md:bottom-[6%] md:left-[12%] md:mt-0 lg:right-[17%] lg:left-[17%]">
        <nav
          aria-label="Footer"
          className={`${anton} flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-[18px] leading-none tracking-normal uppercase`}
        >
          <Link href="/shop">Shop</Link>
          <Link href="/support">Support</Link>
          <Link href="/about">About</Link>
        </nav>
        <div className="mt-[1.6vh] border-t border-[#f0ece2]/30" />
        <div className="flex flex-col items-center gap-3 pt-[1.6vh] text-center text-[13px] leading-none tracking-normal text-[#f0ece2]/85 uppercase sm:flex-row sm:justify-between sm:text-left">
          <p>© Khirka, est. 2026</p>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <Link href="/sign-in" className={footerLink}>
              Sign in
            </Link>
            <Link href="/contact" className={footerLink}>
              Contact
            </Link>
            <Link href="/privacy" className={footerLink}>
              Privacy / Terms
            </Link>
            <a href="mailto:hello@khirka.com" className={footerLink}>
              hello@khirka.com
            </a>
          </div>
          <a href="#top" className={footerLink}>
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
