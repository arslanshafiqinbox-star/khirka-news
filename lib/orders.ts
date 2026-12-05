import { randomBytes } from "node:crypto";
import { ObjectId, type Collection } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { getProduct } from "@/lib/products";
import { isDuplicateKey } from "@/lib/users";

const DB_NAME = "khirka";
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export type OrderItem = {
  product_id: string;
  title: string;
  price: number;
  qty: number;
};

export type OrderRecord = {
  id: string;
  code: string;
  email: string;
  phone: string;
  address: string;
  items: OrderItem[];
  total: number;
  currency: string;
  delivery: "delivered" | "not_delivered";
  paid_at: string;
};

type OrderDoc = {
  _id?: ObjectId;
  code: string;
  stripe_session_id?: string;
  email: string;
  phone: string;
  address: string;
  items: OrderItem[];
  total: number;
  currency: string;
  paid: boolean;
  delivery: "delivered" | "not_delivered";
  paid_at: Date | null;
  created_at: Date;
};

export type OrderDraft = {
  code: string;
  email: string;
  items: OrderItem[];
};

async function ordersCollection(): Promise<Collection<OrderDoc>> {
  const db = await getDb(DB_NAME);
  const exists = await db.listCollections({ name: "orders" }).hasNext();
  if (!exists) await db.createCollection("orders");
  const col = db.collection<OrderDoc>("orders");
  await col.createIndex({ code: 1 }, { unique: true });
  await col.createIndex({ stripe_session_id: 1 }, { unique: true, sparse: true });
  return col;
}

function orderCode() {
  const bytes = randomBytes(6);
  let code = "KH-";
  for (let index = 0; index < bytes.length; index += 1) {
    code += CODE_ALPHABET[bytes[index] % CODE_ALPHABET.length];
  }
  return code;
}

function serialize(doc: OrderDoc & { _id: ObjectId }): OrderRecord {
  return {
    id: doc._id.toHexString(),
    code: doc.code,
    email: doc.email,
    phone: doc.phone,
    address: doc.address,
    items: doc.items,
    total: doc.total,
    currency: doc.currency,
    delivery: doc.delivery,
    paid_at: (doc.paid_at ?? doc.created_at).toISOString(),
  };
}

function moneyPence(price: number) {
  return Math.round(price * 100);
}

export async function createPendingOrder(input: {
  email?: string;
  phone?: string;
  address?: string;
  items?: { id?: string; qty?: number }[];
}): Promise<OrderDraft | { error: string; status: number }> {
  const email = input.email?.trim().toLowerCase().slice(0, 200) ?? "";
  const phone = input.phone?.trim().slice(0, 30) ?? "";
  const address = input.address?.trim().slice(0, 400) ?? "";
  const digits = phone.replace(/\D/g, "");

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "A valid email is required.", status: 400 };
  if (digits.length < 7) return { error: "A phone number is required.", status: 400 };
  if (address.length < 5) return { error: "An address is required.", status: 400 };
  if (!Array.isArray(input.items) || input.items.length === 0 || input.items.length > 30) {
    return { error: "Your basket is empty.", status: 400 };
  }

  const qtyById = new Map<string, number>();
  for (const line of input.items) {
    const id = line.id?.trim() ?? "";
    const qty = Number(line.qty);
    if (!ObjectId.isValid(id) || !Number.isInteger(qty) || qty < 1 || qty > 20) {
      return { error: "A basket item is not valid.", status: 400 };
    }
    qtyById.set(id, (qtyById.get(id) ?? 0) + qty);
  }

  const items: OrderItem[] = [];
  for (const [id, qty] of qtyById) {
    if (qty > 20) return { error: "A basket item is not valid.", status: 400 };
    const product = await getProduct(id);
    if (!product) return { error: "A product in your basket is no longer available.", status: 400 };
    if (moneyPence(product.price) < 1) return { error: "A product in your basket cannot be checked out.", status: 400 };
    items.push({ product_id: product.id, title: product.title, price: product.price, qty });
  }

  const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  if (moneyPence(total) < 30) return { error: "The order total is too small to check out.", status: 400 };

  const col = await ordersCollection();
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const code = orderCode();
    try {
      await col.insertOne({
        code,
        email,
        phone,
        address,
        items,
        total,
        currency: "gbp",
        paid: false,
        delivery: "not_delivered",
        paid_at: null,
        created_at: new Date(),
      });
      return { code, email, items };
    } catch (error) {
      if (!isDuplicateKey(error)) throw error;
    }
  }
  return { error: "Could not start the order.", status: 500 };
}

export async function attachStripeSession(code: string, sessionId: string) {
  const col = await ordersCollection();
  await col.updateOne({ code, paid: false }, { $set: { stripe_session_id: sessionId } });
}

export async function deleteUnpaidOrder(code: string) {
  const col = await ordersCollection();
  await col.deleteOne({ code, paid: false });
}

export async function markOrderPaid(code: string, sessionId: string): Promise<OrderRecord | null> {
  if (!code || !sessionId) return null;
  const col = await ordersCollection();
  const existing = await col.findOne({ code });
  if (!existing?._id) return null;
  if (existing.stripe_session_id && existing.stripe_session_id !== sessionId) return null;
  if (!existing.paid) {
    await col.updateOne(
      { code, paid: false },
      { $set: { paid: true, paid_at: new Date(), delivery: "not_delivered", stripe_session_id: sessionId } }
    );
  }
  const doc = await col.findOne({ code });
  if (!doc?._id || !doc.paid) return null;
  return serialize({ ...doc, _id: doc._id });
}

export async function listPaidOrders(): Promise<OrderRecord[]> {
  const col = await ordersCollection();
  const docs = await col.find({ paid: true }).sort({ paid_at: -1 }).toArray();
  return docs.flatMap((doc) => (doc._id ? [serialize({ ...doc, _id: doc._id })] : []));
}

export async function setOrderDelivery(
  code: string,
  delivery: string
): Promise<OrderRecord | { error: string; status: number }> {
  if (delivery !== "delivered" && delivery !== "not_delivered") {
    return { error: "Choose delivered or not delivered.", status: 400 };
  }
  const col = await ordersCollection();
  const updated = await col.findOneAndUpdate(
    { code, paid: true },
    { $set: { delivery } },
    { returnDocument: "after" }
  );
  if (!updated?._id) return { error: "Order not found.", status: 404 };
  return serialize({ ...updated, _id: updated._id });
}
