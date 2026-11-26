import Link from "next/link";
import KhirkaWordmark from "@/components/KhirkaWordmark";
import NewsletterForm from "@/components/NewsletterForm";

const anton = "font-[family-name:var(--font-anton)] font-normal";
const footerLink = "transition-colors hover:text-[#f0ece2]";

export default function BottomBar() {
  return (
    <footer className="relative mt-500 h-screen bg-[#131313] text-[#f0ece2] subpixel-antialiased">
      <div className="absolute top-[7%] right-[17%] left-[17%] flex items-center justify-between gap-8">
        <div>
          <h2 className={`${anton} m-0 text-[2.5rem] leading-none tracking-normal uppercase`}>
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
        className="absolute top-[62%] right-0 left-0 m-0 text-center font-[family-name:var(--font-arabic)] text-[min(16vw,18vh)] leading-none font-semibold text-[#a33b32]"
      >
        خرقة
      </p>

      <div className="absolute right-[17%] bottom-[6%] left-[17%]">
        <nav
          aria-label="Footer"
          className={`${anton} flex items-center justify-center gap-8 text-[18px] leading-none tracking-normal uppercase`}
        >
          <Link href="/shop">Shop</Link>
          <Link href="/support">Support</Link>
          <Link href="/about">About</Link>
        </nav>
        <div className="mt-[1.6vh] border-t border-[#f0ece2]/30" />
        <div className="flex items-center justify-between gap-4 pt-[1.6vh] text-[13px] leading-none tracking-normal text-[#f0ece2]/85 uppercase">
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
