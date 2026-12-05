import { ObjectId, type Collection } from "mongodb";
import type Stripe from "stripe";
import { getDb } from "@/lib/mongodb";
import { isDuplicateKey, findUserRecordById } from "@/lib/users";

const DB_NAME = "khirka";

export type DonationRecord = {
  id: string;
  amount: number;
  currency: string;
  name: string;
  email: string;
  account_email: string;
  withheld: boolean;
  paid_at: string;
};

type DonationDoc = {
  _id?: ObjectId;
  stripe_session_id: string;
  amount: number;
  currency: string;
  name: string;
  email: string;
  user_id: string | null;
  account_email: string;
  withheld: boolean;
  paid_at: Date;
};

async function donationsCollection(): Promise<Collection<DonationDoc>> {
  const db = await getDb(DB_NAME);
  const exists = await db.listCollections({ name: "donations" }).hasNext();
  if (!exists) await db.createCollection("donations");
  const col = db.collection<DonationDoc>("donations");
  await col.createIndex({ stripe_session_id: 1 }, { unique: true });
  return col;
}

function serialize(doc: DonationDoc & { _id: ObjectId }): DonationRecord {
  return {
    id: doc._id.toHexString(),
    amount: doc.amount,
    currency: doc.currency,
    name: doc.name,
    email: doc.email,
    account_email: doc.account_email,
    withheld: Boolean(doc.withheld),
    paid_at: doc.paid_at.toISOString(),
  };
}

export async function recordPaidDonation(session: Stripe.Checkout.Session) {
  if (session.metadata?.kind !== "donation") return;
  if (session.payment_status !== "paid") return;
  if (!session.id || session.amount_total == null || session.amount_total < 1) return;

  const userId =
    session.metadata.userId && ObjectId.isValid(session.metadata.userId) ? session.metadata.userId : null;
  const user = userId ? await findUserRecordById(userId) : null;
  const withheld = session.metadata.anonymous === "1";
  const email = withheld
    ? ""
    : (session.metadata.donor_email || session.customer_details?.email || session.customer_email || user?.email || "")
        .trim()
        .toLowerCase();
  const name = withheld
    ? "Prefer not to say"
    : session.metadata.donor_name?.trim() || session.customer_details?.name?.trim() || user?.name || "";

  const col = await donationsCollection();
  try {
    await col.insertOne({
      stripe_session_id: session.id,
      amount: session.amount_total / 100,
      currency: (session.currency || "gbp").toLowerCase(),
      name,
      email,
      user_id: user?._id ? userId : null,
      account_email: user?.email ?? "",
      withheld,
      paid_at: new Date(),
    });
  } catch (error) {
    if (isDuplicateKey(error)) return;
    throw error;
  }
}

export async function listDonations(): Promise<DonationRecord[]> {
  const col = await donationsCollection();
  const docs = await col.find({}).sort({ paid_at: -1 }).toArray();
  return docs.flatMap((doc) => (doc._id ? [serialize({ ...doc, _id: doc._id })] : []));
}
