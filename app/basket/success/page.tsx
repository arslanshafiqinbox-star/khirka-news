import type { Metadata } from "next";
import Link from "next/link";
import BottomBar from "@/components/BottomBar";
import SectionNav from "@/components/SectionNav";
import TopBar from "@/components/TopBar";
import { confirmOrderSession } from "@/lib/billing";
import ClearBasket from "./clear";

export const metadata: Metadata = {
  title: "Order paid — Khirka",
};

const display =
  "font-[family-name:var(--font-anton)] font-normal uppercase tracking-[0.01em] leading-[0.9]";

const when = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/London",
});

function money(amount: number) {
  return `£${Number.isInteger(amount) ? amount : amount.toFixed(2)}`;
}

export default async function BasketSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const params = await searchParams;
  let order = null;
  if (params.session_id) {
    try {
      order = await confirmOrderSession(params.session_id);
    } catch {
      order = null;
    }
  }

  return (
    <main className="flex min-h-dvh flex-1 flex-col bg-[#F4EFE4] text-[#0E0E0E]">
      <TopBar />
      <div className="px-5 pt-8 pb-24 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 items-start gap-x-8 gap-y-10 lg:grid-cols-[188px_minmax(0,1fr)] xl:grid-cols-[210px_minmax(0,1fr)] xl:gap-x-14">
          <SectionNav />
          <div className="min-w-0">
            {order ? (
              <>
                <ClearBasket />
                <p className="text-[11px] font-medium tracking-[0.2em] text-[#A6342A] uppercase">Paid</p>
                <h1 className={`${display} mt-3 max-w-[12ch] text-[clamp(46px,6vw,80px)] leading-[0.88]`}>
                  Payment received
                </h1>
                <p className="mt-4 max-w-[42ch] text-[16px] text-[#0E0E0E]/70">
                  Keep this screen. It is your proof of payment.
                </p>
                <article className="mt-8 max-w-[560px] border-[1.5px] border-[#0E0E0E] bg-[#F4EFE4] px-7 py-8 shadow-[10px_10px_0_#E3DAC7]">
                  <p className="text-[11px] tracking-[0.2em] text-[#0E0E0E]/50 uppercase">Khirka order</p>
                  <p className={`${display} mt-3 text-[clamp(36px,5vw,56px)] text-[#A6342A]`}>{order.code}</p>
                  <p className="mt-2 text-[14px] text-[#0E0E0E]/70">{when.format(new Date(order.paid_at))}</p>
                  <p className="mt-1 text-[13px] font-semibold tracking-[0.14em] text-[#A6342A] uppercase">Paid</p>
                  <ul className="mt-6 border-t border-[#0E0E0E]">
                    {order.items.map((item) => (
                      <li key={item.product_id} className="flex justify-between gap-4 border-b border-[#0E0E0E]/15 py-3 text-[15px]">
                        <span>
                          {item.qty} × {item.title}
                        </span>
                        <span className="tabular-nums">{money(item.price * item.qty)}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-4 flex justify-between text-[16px]">
                    <span>Total</span>
                    <span className="tabular-nums">{money(order.total)}</span>
                  </p>
                  <dl className="mt-6 space-y-2 border-t border-[#0E0E0E]/20 pt-4 text-[14px]">
                    <div>
                      <dt className="text-[11px] tracking-[0.14em] text-[#0E0E0E]/50 uppercase">Email</dt>
                      <dd>{order.email}</dd>
                    </div>
                    <div>
                      <dt className="text-[11px] tracking-[0.14em] text-[#0E0E0E]/50 uppercase">Number</dt>
                      <dd>{order.phone}</dd>
                    </div>
                    <div>
                      <dt className="text-[11px] tracking-[0.14em] text-[#0E0E0E]/50 uppercase">Address</dt>
                      <dd className="whitespace-pre-wrap">{order.address}</dd>
                    </div>
                  </dl>
                </article>
              </>
            ) : (
              <>
                <h1 className={`${display} max-w-[14ch] text-[clamp(46px,6vw,72px)] leading-[0.88]`}>
                  Payment not confirmed
                </h1>
                <p className="mt-4 max-w-[42ch] text-[16px] text-[#0E0E0E]/70">
                  This order is not marked paid yet. If you finished checkout, wait a moment and refresh.
                </p>
              </>
            )}
            <Link href="/shop" className="mt-8 inline-block text-[13px] underline">
              Back to the shop
            </Link>
          </div>
        </div>
      </div>
      <BottomBar />
    </main>
  );
}
