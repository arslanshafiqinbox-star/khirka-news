import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import BottomBar from "@/components/BottomBar";
import SectionNav from "@/components/SectionNav";
import TopBar from "@/components/TopBar";
import UsernameForm from "@/components/UsernameForm";
import { savedArticleLinks } from "@/lib/articles";
import { ARTICLES } from "@/lib/khirka/data";
import { sessionUserId } from "@/lib/session";
import { findUserRecordById, toPublicUser } from "@/lib/users";
import { managePayment, signOut } from "./actions";

export const metadata: Metadata = {
  title: "Account — Khirka",
  description: "Your Khirka subscription, username, and saved articles.",
};

const display =
  "font-[family-name:var(--font-anton)] font-normal uppercase tracking-[0.01em] leading-[0.9]";
const kicker = "text-[11px] font-semibold tracking-[0.14em] text-[#A6342A] uppercase";
const sectionTitle = `${display} border-b-2 border-[#0E0E0E] pb-2 text-[clamp(2rem,4vw,2.7rem)]`;

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ billing?: string }>;
}) {
  const userId = await sessionUserId();
  if (!userId) redirect("/sign-in");
  const record = await findUserRecordById(userId);
  if (!record) redirect("/sign-in");
  const user = await toPublicUser(record);
  const params = await searchParams;

  const subscription = user.subscription_details;
  const status =
    subscription.status === "active"
      ? "Active"
      : subscription.status === "cancelled"
        ? "Cancelled"
        : "None";
  const plan =
    subscription.plan && subscription.amount
      ? `${subscription.plan}, £${subscription.amount} a month`
      : "No plan";
  const renews = subscription.renews_at
    ? new Date(subscription.renews_at).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "—";
  const fromJournal = await savedArticleLinks(user.article_saved);
  const savedIds = new Set(fromJournal.map((article) => article.id));
  const saved = [
    ...fromJournal,
    ...user.article_saved.flatMap((id) => {
      if (savedIds.has(id)) return [];
      const article = ARTICLES.find((item) => item.id === id);
      return article ? [{ id: article.id, title: article.title, section: article.section, href: `/#${article.id}` }] : [];
    }),
  ];

  return (
    <main className="flex min-h-dvh flex-1 flex-col bg-[#F4EFE4] text-[#0E0E0E]">
      <TopBar />
      <div className="px-5 pt-8 pb-24 sm:px-8 lg:px-10 lg:pt-10">
        <div className="grid grid-cols-1 items-start gap-x-8 gap-y-10 lg:grid-cols-[188px_minmax(0,1fr)] xl:grid-cols-[210px_minmax(0,1fr)] xl:gap-x-14">
          <SectionNav />
          <div className="min-w-0">
            <p className={kicker}>Account</p>
            <h1 className={`${display} mt-3 text-[clamp(2.6rem,5.4vw,5.15rem)]`}>Welcome back</h1>
            <p className="mt-5 font-[family-name:var(--font-hero-serif)] text-[18px] leading-snug font-normal italic text-[#0E0E0E]/75 sm:text-[19px]">
              You are signed in to Khirka.
            </p>

            <section className="mx-auto mt-14 w-full max-w-[440px] border-[1.5px] border-[#0E0E0E] bg-[#F4EFE4] px-7 py-7 shadow-[10px_10px_0_#E3DAC7]">
              <h2 className={`${display} text-[26px]`}>Your subscription</h2>
              <dl className="mt-5 text-[14px]">
                <div className="flex items-baseline justify-between gap-4 border-b border-[#0E0E0E]/15 py-2.5">
                  <dt>Status</dt>
                  <dd>{status}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 border-b border-[#0E0E0E]/15 py-2.5">
                  <dt>Plan</dt>
                  <dd>{plan}</dd>
                </div>
                <div className="mt-1.5 flex items-baseline justify-between gap-4 border-t-2 border-[#0E0E0E] py-3.5 text-[17px] font-semibold">
                  <dt>Next billing date</dt>
                  <dd className="font-semibold">{renews}</dd>
                </div>
              </dl>
              <form action={managePayment}>
                <button
                  type="submit"
                  className="mt-2 w-full border-[1.5px] border-[#0E0E0E] bg-transparent px-4 py-3.5 text-[11.5px] font-medium tracking-[0.16em] uppercase transition-colors hover:bg-[#0E0E0E] hover:text-[#F4EFE4]"
                >
                  Manage payment details
                </button>
              </form>
              {params.billing === "unavailable" ? (
                <p className="mt-3 text-[13px] leading-relaxed text-[#A6342A]">
                  Stripe could not open payment management. Try again in a moment.
                </p>
              ) : null}
            </section>

            <section className="mt-14">
              <h2 className={sectionTitle}>Username</h2>
              <UsernameForm username={user.username} />
            </section>

            <section className="mt-14">
              <h2 className={sectionTitle}>Saved articles</h2>
              {saved.length ? (
                <ul className="mt-6 divide-y divide-[#0E0E0E]/15 border-b border-[#0E0E0E]/15">
                  {saved.map((article) => (
                    <li key={article.id} className="py-4">
                      <p className={`${kicker}`}>{article.section}</p>
                      <Link href={article.href} className={`${display} mt-1 inline text-[22px]`}>
                        {article.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="mt-10 text-center">
                  <p className="font-[family-name:var(--font-hero-serif)] text-[16px] italic text-[#0E0E0E]/70">
                    No saved articles yet.
                  </p>
                  <Link
                    href="/"
                    className="mt-6 inline-flex border-[1.5px] border-[#0E0E0E] px-5 py-3 text-[11.5px] font-medium tracking-[0.16em] uppercase hover:bg-[#0E0E0E] hover:text-[#F4EFE4]"
                  >
                    Browse the journal
                  </Link>
                </div>
              )}
              <form action={signOut} className="mt-10">
                <button type="submit" className="text-[13px] tracking-[0.08em] uppercase underline">
                  Sign out
                </button>
              </form>
            </section>
          </div>
        </div>
      </div>
      <BottomBar />
    </main>
  );
}
