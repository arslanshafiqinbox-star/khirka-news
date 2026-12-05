import type { Metadata } from "next";
import BottomBar from "@/components/BottomBar";
import SectionNav from "@/components/SectionNav";
import TopBar from "@/components/TopBar";

export const metadata: Metadata = {
  title: "Privacy / Terms — Khirka",
  description: "Privacy, terms, returns and cookies for Khirka.",
};

const display =
  "font-[family-name:var(--font-anton)] font-normal uppercase tracking-[0.01em] leading-[0.95]";

const sections = [
  {
    title: "Privacy Policy",
    paragraphs: [
      "Khirka is a small independent journal based in the United Kingdom. This section explains what information we collect and what we do with it.",
      "If you subscribe, donate, or buy something from the Shop, we collect your name, email address, and payment details. We use this to process your order or subscription, to contact you about it, and to keep basic records for accounting purposes.",
      "If you sign up to the newsletter, we collect your email address so we can send it to you. You can unsubscribe at any time.",
      "We also collect some basic technical information, such as browser type and which pages are visited, to help us understand how the site is used.",
      "We do not sell your data. We only share it with the services we use to run the site, such as payment providers, and only as far as needed to process a payment or delivery.",
      "You can ask us at any time to see, correct, or delete the information we hold about you. Contact us and we will respond as soon as we can.",
    ],
  },
  {
    title: "Cookies",
    paragraphs: [
      "We use a small number of cookies to keep the site working properly and to understand how it is used. We do not use cookies for third party advertising.",
      "You can control or delete cookies through your browser settings at any time.",
    ],
  },
  {
    title: "Terms of Service",
    paragraphs: [
      "By using this site, you agree to these terms.",
      "Subscriptions are billed monthly and can be cancelled at any time. If you cancel, you will keep access until the end of the period you have already paid for. We do not offer refunds for part of a billing period already used.",
      "Donations are one off payments and are not refundable. A donation does not entitle you to any goods or services in return.",
      "Articles are for your own personal reading. Please do not copy or republish them elsewhere without asking us first.",
      "We may update these terms from time to time. We will change the date at the top of this page when we do.",
    ],
  },
  {
    title: "Returns and Refunds",
    paragraphs: [
      "If you buy something from the Shop and change your mind, you can return it within 30 days of delivery, as long as it is unused and in its original packaging.",
      "To arrange a return, contact us with your order number and we will explain the next steps.",
      "Once we receive the returned item, we will refund you to the original payment method within a few working days.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <main className="flex min-h-dvh flex-1 flex-col bg-[#F4EFE4] text-[#0E0E0E]">
      <TopBar />
      <div className="px-5 pt-8 pb-24 sm:px-8 lg:px-10 lg:pt-10">
        <div className="grid grid-cols-1 items-start gap-x-8 gap-y-10 lg:grid-cols-[188px_minmax(0,1fr)] xl:grid-cols-[210px_minmax(0,1fr)] xl:gap-x-14">
          <SectionNav />
          <div className="min-w-0 max-w-[680px]">
            <p className="text-[11px] font-medium tracking-[0.2em] text-[#A6342A] uppercase">Privacy & Terms</p>
            <h1 className={`${display} mt-3 max-w-[16ch] text-[clamp(42px,6vw,72px)] leading-[0.9]`}>
              Privacy, terms, returns and cookies
            </h1>
            <p className="mt-5 font-[family-name:var(--font-fraunces)] text-[18px] text-[#0E0E0E]/75 italic">
              Plain language, kept short. Last updated September 2026.
            </p>
            {sections.map((section) => (
              <section key={section.title} className="mt-10">
                <h2 className={`${display} text-[24px]`}>{section.title}</h2>
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph} className="mt-3.5 text-[16px] leading-relaxed text-[#0E0E0E]/75">
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}
            <section className="mt-10">
              <h2 className={`${display} text-[24px]`}>Contact</h2>
              <p className="mt-3.5 text-[16px] leading-relaxed text-[#0E0E0E]/75">
                If you have any questions about this page, write to{" "}
                <a href="mailto:hello@khirka.com" className="text-[#0E0E0E] underline">
                  hello@khirka.com
                </a>
                .
              </p>
            </section>
          </div>
        </div>
      </div>
      <BottomBar />
    </main>
  );
}
