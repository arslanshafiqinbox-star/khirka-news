import { NextRequest, NextResponse } from "next/server";
import { applySubscriptionEvent, confirmCheckoutSession } from "@/lib/billing";
import { recordPaidDonation } from "@/lib/donations";
import { markOrderPaid } from "@/lib/orders";
import type Stripe from "stripe";

export async function POST(request: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!secret) {
    return NextResponse.json(
      { ok: false, message: "Missing STRIPE_WEBHOOK_SECRET" },
      { status: 500 }
    );
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ ok: false, message: "Missing Stripe signature" }, { status: 400 });
  }

  try {
    const { default: StripeClient } = await import("stripe");
    const key = process.env.STRIPE_SECRET_KEY?.trim();
    if (!key) {
      return NextResponse.json({ ok: false, message: "Missing STRIPE_SECRET_KEY" }, { status: 500 });
    }
    const stripe = new StripeClient(key);
    const event = stripe.webhooks.constructEvent(await request.text(), signature, secret);

    if (
      event.type === "checkout.session.completed" ||
      event.type === "checkout.session.async_payment_succeeded"
    ) {
      const session = event.data.object as Stripe.Checkout.Session;
      if (session.metadata?.kind === "donation") {
        await recordPaidDonation(session);
      } else if (session.metadata?.kind === "order") {
        if (session.payment_status === "paid" && session.metadata.order_code && session.id) {
          await markOrderPaid(session.metadata.order_code, session.id);
        }
      } else if (event.type === "checkout.session.completed" && session.id) {
        await confirmCheckoutSession(session.id);
      }
    }

    if (
      event.type === "customer.subscription.updated" ||
      event.type === "customer.subscription.deleted"
    ) {
      await applySubscriptionEvent(event.data.object as Stripe.Subscription);
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ ok: false, message }, { status: 400 });
  }
}
