import type { Metadata } from "next";
import Link from "next/link";
import BottomBar from "@/components/BottomBar";
import TopBar from "@/components/TopBar";
import { confirmCheckoutSession } from "@/lib/billing";

export const metadata: Metadata = {
  title: "Subscription — Khirka",
};

const heading =
  "font-[family-name:var(--font-anton)] text-[clamp(2.4rem,5vw,4.5rem)] leading-[0.9] font-normal tracking-[0.01em] uppercase";

export default async function SubscriptionSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id: sessionId } = await searchParams;
  const result = sessionId
    ? await confirmCheckoutSession(sessionId).catch((error: unknown) => ({
        error: error instanceof Error ? error.message : "Could not confirm the payment.",
        status: 500,
      }))
    : { error: "Missing payment session.", status: 400 };

  const user = "user" in result ? result.user : null;
  const renews = user?.subscription_details.renews_at
    ? new Date(user.subscription_details.renews_at).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : null;

  return (
    <main className="flex min-h-dvh flex-1 flex-col bg-[#F4EFE4] text-[#0E0E0E]">
      <TopBar />
      <div className="mx-auto w-full max-w-[680px] px-5 py-16 sm:px-8">
        <p className="text-[11px] font-semibold tracking-[0.14em] text-[#A6342A] uppercase">
          Subscription
        </p>
        <h1 className={`${heading} mt-3`}>
          {user ? "You are subscribed" : "Payment not confirmed"}
        </h1>
        {user ? (
          <div className="mt-6 max-w-[46ch] space-y-3 text-[16px] leading-relaxed text-[#0E0E0E]/80">
            <p>
              {user.name}, your Digital subscription is active at £5 a month.
              {renews ? ` The next bill is ${renews}.` : ""}
            </p>
            <p>Sign in with the email and password you just created.</p>
          </div>
        ) : (
          <p className="mt-6 max-w-[46ch] text-[16px] leading-relaxed text-[#0E0E0E]/80">
            {"error" in result ? result.error : "Stripe has not confirmed this payment."}
          </p>
        )}
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/sign-in"
            className="inline-flex bg-[#0E0E0E] px-6 py-3.5 text-[11.5px] font-medium tracking-[0.18em] text-[#F4EFE4] uppercase"
          >
            Sign in
          </Link>
          <Link
            href="/"
            className="inline-flex border-[1.5px] border-[#0E0E0E] px-6 py-3.5 text-[11.5px] font-medium tracking-[0.18em] uppercase"
          >
            Back to Khirka
          </Link>
        </div>
      </div>
      <BottomBar />
    </main>
  );
}
