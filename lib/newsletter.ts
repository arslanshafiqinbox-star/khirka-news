import { ObjectId, type Collection } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { isDuplicateKey } from "@/lib/users";

const DB_NAME = "khirka";

export type NewsletterRecord = {
  id: string;
  email: string;
  created_at: string;
};

type NewsletterDoc = {
  _id?: ObjectId;
  email: string;
  created_at: Date;
};

async function newsletterCollection(): Promise<Collection<NewsletterDoc>> {
  const db = await getDb(DB_NAME);
  const exists = await db.listCollections({ name: "newsletter_emails" }).hasNext();
  if (!exists) await db.createCollection("newsletter_emails");
  const col = db.collection<NewsletterDoc>("newsletter_emails");
  await col.createIndex({ email: 1 }, { unique: true });
  return col;
}

export async function addNewsletterEmail(raw: string): Promise<{ ok: true } | { error: string; status: number }> {
  const email = raw.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "A valid email is required.", status: 400 };
  }
  const col = await newsletterCollection();
  try {
    await col.insertOne({ email, created_at: new Date() });
  } catch (error) {
    if (!isDuplicateKey(error)) throw error;
  }
  return { ok: true };
}

export async function listNewsletterEmails(): Promise<NewsletterRecord[]> {
  const col = await newsletterCollection();
  const docs = await col.find({}).sort({ created_at: -1 }).toArray();
  return docs.flatMap((doc) =>
    doc._id
      ? [{ id: doc._id.toHexString(), email: doc.email, created_at: doc.created_at.toISOString() }]
      : []
  );
}
