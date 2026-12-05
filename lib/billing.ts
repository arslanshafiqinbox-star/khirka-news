import type Stripe from "stripe";
import { NextRequest } from "next/server";
import { recordPaidDonation } from "@/lib/donations";
import {
  attachStripeSession,
  createPendingOrder,
  deleteUnpaidOrder,
  markOrderPaid,
  type OrderItem,
} from "@/lib/orders";
import {
  activateSubscription,
  createUser,
  findUserRecordByEmail,
  findUserRecordById,
  isDuplicateKey,
  saveStripeCustomerId,
  setSubscriptionByStripeId,
  verifyPassword,
  type PublicUser,
} from "@/lib/users";

const PLAN = {
  name: "Khirka Digital",
  amount: 500,
  currency: "gbp",
  displayAmount: 5,
} as const;

type BillingResult =
  | { url: string }
  | { user: PublicUser; alreadyActive: true }
  | { error: string; status: number };

let stripeClient: Stripe | null = null;

async function stripe() {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) throw new Error("Missing STRIPE_SECRET_KEY");
  if (!stripeClient) {
    const { default: StripeClient } = await import("stripe");
    stripeClient = new StripeClient(key);
  }
  return stripeClient;
}

export function originFrom(header: (name: string) => string | null) {
  const sent = header("origin")?.trim();
  if (sent && /^https?:\/\/[^/]+$/i.test(sent)) return sent;

  const referer = header("referer");
  if (referer) {
    try {
      const url = new URL(referer);
      if (url.protocol === "http:" || url.protocol === "https:") return url.origin;
    } catch {
      // Fall through to the host the request arrived on.
    }
  }

  const host = (header("x-forwarded-host") ?? header("host") ?? "").split(",")[0].trim();
  const forwarded = header("x-forwarded-proto")?.split(",")[0].trim();
  const proto = forwarded || (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  return `${proto}://${host}`;
}

export function requestOrigin(request: NextRequest) {
  return originFrom((name) => request.headers.get(name));
}

function renewsAt(subscription: Stripe.Subscription | null) {
  const periodEnd = subscription?.items.data[0]?.current_period_end;
  if (!periodEnd) return null;
  return new Date(periodEnd * 1000).toISOString();
}

export async function beginSubscription(input: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  origin: string;
}): Promise<BillingResult> {
  const firstName = input.firstName.trim();
  const lastName = input.lastName.trim();
  const email = input.email.trim().toLowerCase();
  const password = input.password;
  if (!email || !email.includes("@")) return { error: "a valid email is required", status: 400 };
  if (password.length < 8) return { error: "password must be at least 8 characters", status: 400 };

  let record = await findUserRecordByEmail(email);
  if (!record) {
    if (!firstName || !lastName) return { error: "first and last name are required", status: 400 };
    try {
      const created = await createUser({
        first_name: firstName,
        last_name: lastName,
        email,
        password,
      });
      if ("error" in created) return created;
    } catch (error) {
      if (!isDuplicateKey(error)) throw error;
    }
    record = await findUserRecordByEmail(email);
  } else {
    const matches = await verifyPassword(password, record.password_hash);
    if (!matches) {
      return { error: "An account with that email already exists.", status: 409 };
    }
  }

  if (!record?._id) return { error: "Could not create the account.", status: 500 };
  if (record.subscription_details.status === "active") {
    return { error: "This account is already subscribed. Sign in instead.", status: 409 };
  }

  const client = await stripe();
  let customerId = record.stripe_customer_id;
  if (customerId) {
    const existing = await client.subscriptions.list({
      customer: customerId,
      status: "active",
      limit: 1,
    });
    const current = existing.data[0];
    if (current) {
      const user = await activateSubscription(record._id.toHexString(), {
        customerId,
        subscriptionId: current.id,
        renewsAt: renewsAt(current),
      });
      if (!user) return { error: "Account not found.", status: 404 };
      return { user, alreadyActive: true };
    }
  } else {
    const customer = await client.customers.create({
      email,
      name: `${firstName} ${lastName}`.trim() || record.name,
      metadata: { userId: record._id.toHexString() },
    });
    customerId = customer.id;
    await saveStripeCustomerId(record._id.toHexString(), customerId);
  }

  const session = await client.checkout.sessions.create({
    mode: "subscription",
    customer: customerId ?? undefined,
    client_reference_id: record._id.toHexString(),
    metadata: { userId: record._id.toHexString() },
    subscription_data: { metadata: { userId: record._id.toHexString() } },
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: PLAN.currency,
          unit_amount: PLAN.amount,
          recurring: { interval: "month" },
          product_data: { name: PLAN.name },
        },
      },
    ],
    success_url: `${input.origin}/support/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${input.origin}/support?cancelled=1`,
  });

  if (!session.url) return { error: "Stripe did not return a checkout link.", status: 502 };
  return { url: session.url };
}

export async function beginDonation(
  amountPounds: number,
  origin: string,
  donor: { userId?: string | null; name?: string; email?: string; anonymous?: boolean } = {}
): Promise<{ url: string } | { error: string; status: number }> {
  if (!Number.isInteger(amountPounds) || amountPounds < 1 || amountPounds > 10000) {
    return { error: "Enter a whole amount of at least £1.", status: 400 };
  }

  const linkedUser = donor.userId && /^[a-f0-9]{24}$/i.test(donor.userId) ? donor.userId : "";
  let donorName = "";
  let donorEmail = "";
  let anonymous = false;

  if (linkedUser) {
    const user = await findUserRecordById(linkedUser);
    donorName = user?.name?.trim().slice(0, 80) ?? "";
    donorEmail = user?.email?.trim().toLowerCase().slice(0, 200) ?? "";
  } else if (donor.anonymous) {
    anonymous = true;
  } else {
    donorName = donor.name?.trim().slice(0, 80) ?? "";
    donorEmail = donor.email?.trim().toLowerCase().slice(0, 200) ?? "";
    if (!donorName) return { error: "Name is required.", status: 400 };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(donorEmail)) {
      return { error: "A valid email is required.", status: 400 };
    }
  }

  const client = await stripe();
  const session = await client.checkout.sessions.create({
    mode: "payment",
    ...(donorEmail ? { customer_email: donorEmail } : {}),
    metadata: {
      kind: "donation",
      anonymous: anonymous ? "1" : "0",
      ...(linkedUser ? { userId: linkedUser } : {}),
      ...(donorName ? { donor_name: donorName } : {}),
      ...(donorEmail ? { donor_email: donorEmail } : {}),
    },
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "gbp",
          unit_amount: amountPounds * 100,
          product_data: { name: "Khirka donation" },
        },
      },
    ],
    success_url: `${origin}/support?donated=1&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/support`,
  });
  if (!session.url) return { error: "Stripe did not return a checkout link.", status: 502 };
  return { url: session.url };
}

function orderLineItems(items: OrderItem[]) {
  return items.map((item) => ({
    quantity: item.qty,
    price_data: {
      currency: "gbp" as const,
      unit_amount: Math.round(item.price * 100),
      product_data: { name: item.title.slice(0, 120) || "Khirka order" },
    },
  }));
}

export async function beginShopOrder(
  input: {
    email?: string;
    phone?: string;
    address?: string;
    items?: { id?: string; qty?: number }[];
  },
  origin: string
): Promise<{ url: string } | { error: string; status: number }> {
  const draft = await createPendingOrder(input);
  if ("error" in draft) return draft;

  try {
    const client = await stripe();
    const session = await client.checkout.sessions.create({
      mode: "payment",
      customer_email: draft.email,
      metadata: { kind: "order", order_code: draft.code },
      line_items: orderLineItems(draft.items),
      success_url: `${origin}/basket/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/basket`,
    });
    if (!session.url || !session.id) {
      await deleteUnpaidOrder(draft.code);
      return { error: "Stripe did not return a checkout link.", status: 502 };
    }
    await attachStripeSession(draft.code, session.id);
    return { url: session.url };
  } catch (error) {
    await deleteUnpaidOrder(draft.code);
    throw error;
  }
}

export async function confirmOrderSession(sessionId: string) {
  if (!sessionId.startsWith("cs_")) return null;
  const client = await stripe();
  const session = await client.checkout.sessions.retrieve(sessionId);
  if (session.metadata?.kind !== "order" || session.payment_status !== "paid" || !session.id) return null;
  const code = session.metadata.order_code ?? "";
  return markOrderPaid(code, session.id);
}

export async function confirmDonationSession(sessionId: string) {
  if (!sessionId.startsWith("cs_")) return;
  const client = await stripe();
  const session = await client.checkout.sessions.retrieve(sessionId);
  await recordPaidDonation(session);
}

export async function confirmCheckoutSession(sessionId: string) {
  const client = await stripe();
  const session = await client.checkout.sessions.retrieve(sessionId, {
    expand: ["subscription"],
  });
  if (session.status !== "complete") {
    return { error: "Payment is not complete yet.", status: 402 as const };
  }

  const userId = session.metadata?.userId || session.client_reference_id;
  if (!userId) return { error: "This payment is not linked to an account.", status: 400 as const };

  const subscription = session.subscription;
  const subscriptionRecord =
    subscription && typeof subscription !== "string" ? subscription : null;
  const subscriptionId =
    typeof subscription === "string" ? subscription : subscriptionRecord?.id ?? null;
  const customerId =
    typeof session.customer === "string" ? session.customer : session.customer?.id ?? null;

  const user = await activateSubscription(userId, {
    customerId,
    subscriptionId,
    renewsAt: renewsAt(subscriptionRecord),
  });
  if (!user) return { error: "Account not found.", status: 404 as const };
  return { user };
}

export async function applySubscriptionEvent(subscription: Stripe.Subscription) {
  if (subscription.status === "incomplete" || subscription.status === "incomplete_expired") return;
  const status =
    subscription.status === "active" ||
    subscription.status === "trialing" ||
    subscription.status === "past_due"
      ? "active"
      : "cancelled";
  await setSubscriptionByStripeId(
    subscription.id,
    status,
    status === "active" ? renewsAt(subscription) : null
  );
}

export async function billingPortalUrl(customerId: string, returnUrl: string) {
  const client = await stripe();
  const session = await client.billingPortal.sessions.create({
    customer: customerId,
    return_url: returnUrl,
  });
  return session.url;
}
