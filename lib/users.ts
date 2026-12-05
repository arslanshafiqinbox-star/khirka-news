import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { ObjectId, type Collection } from "mongodb";
import { getDb } from "@/lib/mongodb";

const scryptAsync = promisify(scrypt);
const DB_NAME = "khirka";

export const USER_ROLES = ["reader", "admin", "superadmin"] as const;
export const SUPER_ADMIN_EMAIL = "mk0906145@gmail.com";
export type UserRole = (typeof USER_ROLES)[number];

export type SubscriptionDetails = {
  status: "none" | "active" | "cancelled";
  plan: string | null;
  amount: number | null;
  currency: string;
  renews_at: string | null;
};

export type UserComment = {
  id: string;
  article_id: string;
  body: string;
  created_at: string;
};

export type PublicUser = {
  id: string;
  name: string;
  first_name: string;
  last_name: string;
  email: string;
  role: UserRole;
  subscription_details: SubscriptionDetails;
  article_saved: string[];
  comments: UserComment[];
  username: string | null;
};

type UserDoc = {
  _id?: ObjectId;
  name: string;
  first_name: string;
  last_name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  subscription_details: SubscriptionDetails;
  article_saved: string[];
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  username?: string;
  username_lower?: string;
  created_at: Date;
  updated_at: Date;
};

type CommentDoc = {
  _id?: ObjectId;
  user_id: ObjectId;
  article_id: string;
  body: string;
  created_at: Date;
  parent_id?: ObjectId | null;
  status?: "pending" | "approved" | "rejected";
  likes?: string[];
  dislikes?: string[];
};

export type CommentInput = {
  id?: string;
  article_id?: string;
  body?: string;
};

export type UserWriteInput = {
  name?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  password?: string;
  role?: string;
  subscription_details?: Partial<SubscriptionDetails> | null;
  article_saved?: unknown;
  comments?: CommentInput[];
};

const DEFAULT_SUBSCRIPTION: SubscriptionDetails = {
  status: "none",
  plan: null,
  amount: null,
  currency: "GBP",
  renews_at: null,
};

let ready: Promise<void> | null = null;

export function ensureUserCollections() {
  if (!ready) {
    ready = setupCollections().catch((error) => {
      ready = null;
      throw error;
    });
  }
  return ready;
}

async function setupCollections() {
  const db = await getDb(DB_NAME);
  for (const name of ["users", "comments"] as const) {
    const exists = await db.listCollections({ name }).hasNext();
    if (!exists) await db.createCollection(name);
  }
  const users = db.collection("users");
  await users.createIndex({ email: 1 }, { unique: true });
  await users.createIndex({ stripe_customer_id: 1 }, { sparse: true });
  await users.createIndex({ stripe_subscription_id: 1 }, { sparse: true });
  await users.createIndex(
    { username_lower: 1 },
    { unique: true, partialFilterExpression: { username_lower: { $type: "string" } } }
  );
  await db.collection("comments").createIndex({ user_id: 1, created_at: -1 });
  await db.collection("comments").createIndex({ article_id: 1 });
}

async function usersCollection(): Promise<Collection<UserDoc>> {
  await ensureUserCollections();
  const db = await getDb(DB_NAME);
  return db.collection<UserDoc>("users");
}

async function commentsCollection(): Promise<Collection<CommentDoc>> {
  await ensureUserCollections();
  const db = await getDb(DB_NAME);
  return db.collection<CommentDoc>("comments");
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const derived = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${salt}:${derived.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const derived = (await scryptAsync(password, salt, 64)) as Buffer;
  const hashBuf = Buffer.from(hash, "hex");
  if (hashBuf.length !== derived.length) return false;
  return timingSafeEqual(hashBuf, derived);
}

export function isDuplicateKey(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code: number }).code === 11000
  );
}

function emptyToNull(value: unknown) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed || null;
}

export function parseSubscription(
  value: Partial<SubscriptionDetails> | null | undefined,
  base: SubscriptionDetails = DEFAULT_SUBSCRIPTION
): SubscriptionDetails | { error: string } {
  if (value == null) return { ...base };
  const status = value.status ?? base.status;
  if (status !== "none" && status !== "active" && status !== "cancelled") {
    return { error: "subscription_details.status must be none, active, or cancelled" };
  }
  const amount =
    value.amount === undefined ? base.amount : value.amount === null ? null : Number(value.amount);
  if (amount !== null && !Number.isFinite(amount)) {
    return { error: "subscription_details.amount must be a number" };
  }
  const renews =
    value.renews_at === undefined ? base.renews_at : emptyToNull(value.renews_at);
  if (renews && Number.isNaN(Date.parse(renews))) {
    return { error: "subscription_details.renews_at must be a date" };
  }
  return {
    status,
    plan: value.plan === undefined ? base.plan : emptyToNull(value.plan),
    amount,
    currency:
      value.currency === undefined
        ? base.currency
        : emptyToNull(value.currency) ?? "GBP",
    renews_at: renews,
  };
}

export function parseArticleIds(value: unknown): string[] | { error: string } {
  if (!Array.isArray(value)) return { error: "article_saved must be a list of ids" };
  const ids: string[] = [];
  for (const item of value) {
    if (typeof item !== "string" || !item.trim()) {
      return { error: "article_saved must be a list of ids" };
    }
    const id = item.trim();
    if (!ids.includes(id)) ids.push(id);
  }
  return ids;
}

export function parseRole(value: unknown, fallback: UserRole = "reader"): UserRole | { error: string } {
  if (value === undefined) return fallback;
  if (value === "reader" || value === "admin" || value === "superadmin") return value;
  return { error: "role must be reader, admin, or superadmin" };
}

function parseCommentInputs(comments: CommentInput[]) {
  const parsed: { id?: string; article_id: string; body: string }[] = [];
  for (const comment of comments) {
    const articleId = comment.article_id?.trim();
    const body = comment.body?.trim();
    if (!articleId || !body) {
      return { error: "each comment needs an article_id and a body" as const };
    }
    if (comment.id && !ObjectId.isValid(comment.id)) {
      return { error: "a comment id is invalid" as const };
    }
    parsed.push({ id: comment.id, article_id: articleId, body });
  }
  return { comments: parsed };
}

async function commentsForUser(userId: ObjectId): Promise<UserComment[]> {
  const col = await commentsCollection();
  const docs = await col.find({ user_id: userId }).sort({ created_at: -1 }).toArray();
  return docs.map((doc) => ({
    id: doc._id!.toHexString(),
    article_id: doc.article_id,
    body: doc.body,
    created_at: doc.created_at.toISOString(),
  }));
}

function splitName(doc: Pick<UserDoc, "name" | "first_name" | "last_name">) {
  const first = doc.first_name?.trim() || doc.name.trim().split(/\s+/)[0] || "";
  const last = doc.last_name?.trim() || doc.name.trim().split(/\s+/).slice(1).join(" ");
  return { first_name: first, last_name: last };
}

export async function toPublicUser(doc: UserDoc & { _id: ObjectId }): Promise<PublicUser> {
  const names = splitName(doc);
  return {
    id: doc._id.toHexString(),
    name: doc.name,
    first_name: names.first_name,
    last_name: names.last_name,
    email: doc.email,
    role: doc.role,
    subscription_details: doc.subscription_details,
    article_saved: Array.isArray(doc.article_saved) ? doc.article_saved : [],
    comments: await commentsForUser(doc._id),
    username: doc.username ?? null,
  };
}

export async function listUsers(): Promise<PublicUser[]> {
  const col = await usersCollection();
  const docs = await col.find({}).sort({ created_at: -1 }).toArray();
  return Promise.all(docs.map((doc) => toPublicUser({ ...doc, _id: doc._id! })));
}

export async function getUser(id: string): Promise<PublicUser | null> {
  if (!ObjectId.isValid(id)) return null;
  const col = await usersCollection();
  const doc = await col.findOne({ _id: new ObjectId(id) });
  if (!doc?._id) return null;
  return toPublicUser({ ...doc, _id: doc._id });
}

export async function createUser(
  input: UserWriteInput
): Promise<{ user: PublicUser } | { error: string; status: number }> {
  const firstName = input.first_name?.trim() ?? "";
  const lastName = input.last_name?.trim() ?? "";
  const name = input.name?.trim() || [firstName, lastName].filter(Boolean).join(" ");
  const email = input.email?.trim().toLowerCase();
  const password = input.password ?? "";
  if (!name) return { error: "name is required", status: 400 };
  if (!email || !email.includes("@")) return { error: "a valid email is required", status: 400 };
  if (password.length < 8) return { error: "password must be at least 8 characters", status: 400 };

  const parsedRole = parseRole(input.role);
  if (typeof parsedRole !== "string") return { error: parsedRole.error, status: 400 };
  const role = email === SUPER_ADMIN_EMAIL ? "superadmin" : parsedRole === "superadmin" ? "admin" : parsedRole;
  const subscription = parseSubscription(input.subscription_details);
  if ("error" in subscription) return { error: subscription.error, status: 400 };
  const saved = input.article_saved === undefined ? [] : parseArticleIds(input.article_saved);
  if ("error" in saved) return { error: saved.error, status: 400 };
  const comments = input.comments ? parseCommentInputs(input.comments) : { comments: [] };
  if ("error" in comments && comments.error) return { error: comments.error, status: 400 };

  const now = new Date();
  const doc: UserDoc = {
    name,
    first_name: firstName,
    last_name: lastName,
    email,
    password_hash: await hashPassword(password),
    role,
    subscription_details: subscription,
    article_saved: saved,
    stripe_customer_id: null,
    stripe_subscription_id: null,
    created_at: now,
    updated_at: now,
  };

  const col = await usersCollection();
  const result = await col.insertOne(doc);
  if (comments.comments.length) {
    const commentCol = await commentsCollection();
    await commentCol.insertMany(
      comments.comments.map((comment) => ({
        user_id: result.insertedId,
        article_id: comment.article_id,
        body: comment.body,
        created_at: now,
      }))
    );
  }

  return { user: await toPublicUser({ ...doc, _id: result.insertedId }) };
}

export async function updateUser(
  id: string,
  input: UserWriteInput
): Promise<{ user: PublicUser } | { error: string; status: number }> {
  if (!ObjectId.isValid(id)) return { error: "invalid id", status: 400 };
  const col = await usersCollection();
  const existing = await col.findOne({ _id: new ObjectId(id) });
  if (!existing?._id) return { error: "user not found", status: 404 };

  const updates: Partial<UserDoc> = {};
  if (input.name !== undefined) {
    const name = input.name.trim();
    if (!name) return { error: "name cannot be empty", status: 400 };
    updates.name = name;
  }
  if (input.first_name !== undefined || input.last_name !== undefined) {
    const first =
      input.first_name !== undefined ? input.first_name.trim() : existing.first_name?.trim() || "";
    const last =
      input.last_name !== undefined ? input.last_name.trim() : existing.last_name?.trim() || "";
    updates.first_name = first;
    updates.last_name = last;
    if (input.name === undefined) {
      const name = [first, last].filter(Boolean).join(" ");
      if (!name) return { error: "name is required", status: 400 };
      updates.name = name;
    }
  }
  if (input.email !== undefined) {
    const email = input.email.trim().toLowerCase();
    if (!email || !email.includes("@")) return { error: "a valid email is required", status: 400 };
    if (existing.email === SUPER_ADMIN_EMAIL && email !== SUPER_ADMIN_EMAIL) {
      return { error: "the super admin email cannot be changed", status: 400 };
    }
    updates.email = email;
  }
  if (input.password !== undefined) {
    if (input.password.length < 8) {
      return { error: "password must be at least 8 characters", status: 400 };
    }
    updates.password_hash = await hashPassword(input.password);
  }
  if (input.role !== undefined) {
    const role = parseRole(input.role);
    if (typeof role !== "string") return { error: role.error, status: 400 };
    updates.role = role === "superadmin" ? "admin" : role;
  }
  if ((updates.email ?? existing.email) === SUPER_ADMIN_EMAIL) {
    updates.role = "superadmin";
  }
  if (input.subscription_details !== undefined) {
    const subscription = parseSubscription(
      input.subscription_details,
      existing.subscription_details
    );
    if ("error" in subscription) return { error: subscription.error, status: 400 };
    updates.subscription_details = subscription;
  }
  if (input.article_saved !== undefined) {
    const saved = parseArticleIds(input.article_saved);
    if ("error" in saved) return { error: saved.error, status: 400 };
    updates.article_saved = saved;
  }

  let nextComments: { id?: string; article_id: string; body: string }[] | null = null;
  if (input.comments !== undefined) {
    const comments = parseCommentInputs(input.comments);
    if ("error" in comments && comments.error) return { error: comments.error, status: 400 };
    nextComments = comments.comments;
  }

  if (Object.keys(updates).length === 0 && !nextComments) {
    return { error: "nothing to update", status: 400 };
  }

  updates.updated_at = new Date();
  const updated = await col.findOneAndUpdate(
    { _id: existing._id },
    { $set: updates },
    { returnDocument: "after" }
  );
  if (!updated?._id) return { error: "user not found", status: 404 };

  if (nextComments) await replaceComments(existing._id, nextComments);
  return { user: await toPublicUser(updated) };
}

async function replaceComments(
  userId: ObjectId,
  comments: { id?: string; article_id: string; body: string }[]
) {
  const col = await commentsCollection();
  const keep = comments.flatMap((comment) => (comment.id ? [new ObjectId(comment.id)] : []));
  await col.deleteMany({
    user_id: userId,
    ...(keep.length ? { _id: { $nin: keep } } : {}),
  });

  const now = new Date();
  for (const comment of comments) {
    if (comment.id) {
      await col.updateOne(
        { _id: new ObjectId(comment.id), user_id: userId },
        { $set: { article_id: comment.article_id, body: comment.body } }
      );
    } else {
      await col.insertOne({
        user_id: userId,
        article_id: comment.article_id,
        body: comment.body,
        created_at: now,
        parent_id: null,
        status: "approved",
        likes: [],
        dislikes: [],
      });
    }
  }
}

export async function deleteUser(id: string): Promise<{ ok: true } | { error: string; status: number }> {
  if (!ObjectId.isValid(id)) return { error: "invalid id", status: 400 };
  const userId = new ObjectId(id);
  const col = await usersCollection();
  const existing = await col.findOne({ _id: userId });
  if (!existing) return { error: "user not found", status: 404 };
  if (existing.email === SUPER_ADMIN_EMAIL) {
    return { error: "the super admin cannot be deleted", status: 400 };
  }
  const result = await col.deleteOne({ _id: userId });
  if (result.deletedCount === 0) return { error: "user not found", status: 404 };
  const comments = await commentsCollection();
  await comments.deleteMany({ user_id: userId });
  return { ok: true };
}

export async function authenticateUser(
  email: string,
  password: string
): Promise<PublicUser | null> {
  const normalized = email.trim().toLowerCase();
  if (!normalized || !password) return null;
  const col = await usersCollection();
  const doc = await col.findOne({ email: normalized });
  if (!doc?._id) return null;
  const matches = await verifyPassword(password, doc.password_hash);
  if (!matches) return null;
  return toPublicUser({ ...doc, _id: doc._id });
}

export async function findUserRecordById(id: string) {
  if (!ObjectId.isValid(id)) return null;
  const col = await usersCollection();
  const doc = await col.findOne({ _id: new ObjectId(id) });
  if (!doc?._id) return null;
  return { ...doc, _id: doc._id };
}

export async function toggleSavedArticle(userId: string, articleId: string) {
  if (!ObjectId.isValid(userId) || !ObjectId.isValid(articleId)) {
    return { error: "article not found", status: 404 as const };
  }
  const col = await usersCollection();
  const existing = await col.findOne({ _id: new ObjectId(userId) });
  if (!existing?._id) return { error: "Sign in to save an article.", status: 401 as const };
  const saved = Array.isArray(existing.article_saved) ? existing.article_saved : [];
  const already = saved.includes(articleId);
  const next = already ? saved.filter((id) => id !== articleId) : [...saved, articleId];
  await col.updateOne({ _id: existing._id }, { $set: { article_saved: next, updated_at: new Date() } });
  return { saved: !already };
}

export async function setUsername(userId: string, raw: string) {
  const username = raw.trim();
  if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) {
    return { error: "Use 3–20 letters, numbers, or underscores.", status: 400 as const };
  }
  if (!ObjectId.isValid(userId)) return { error: "user not found", status: 404 as const };
  const col = await usersCollection();
  const existing = await col.findOne({ _id: new ObjectId(userId) });
  if (!existing?._id) return { error: "user not found", status: 404 as const };
  if (existing.username) return { error: "Your username cannot be changed.", status: 409 as const };

  const usernameLower = username.toLowerCase();
  const taken = await col.findOne({ username_lower: usernameLower });
  if (taken) return { error: "That username is already taken.", status: 409 as const };

  try {
    const updated = await col.findOneAndUpdate(
      { _id: existing._id, username: { $exists: false } },
      { $set: { username, username_lower: usernameLower, updated_at: new Date() } },
      { returnDocument: "after" }
    );
    if (!updated?._id) return { error: "Your username cannot be changed.", status: 409 as const };
    return { user: await toPublicUser({ ...updated, _id: updated._id }) };
  } catch (error) {
    if (isDuplicateKey(error)) return { error: "That username is already taken.", status: 409 as const };
    throw error;
  }
}

export async function findUserRecordByEmail(email: string) {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return null;
  const col = await usersCollection();
  const doc = await col.findOne({ email: normalized });
  if (!doc?._id) return null;
  return { ...doc, _id: doc._id };
}

export async function saveStripeCustomerId(userId: string, customerId: string) {
  const col = await usersCollection();
  await col.updateOne(
    { _id: new ObjectId(userId) },
    { $set: { stripe_customer_id: customerId, updated_at: new Date() } }
  );
}

export async function activateSubscription(
  userId: string,
  input: { customerId: string | null; subscriptionId: string | null; renewsAt: string | null }
) {
  if (!ObjectId.isValid(userId)) return null;
  const col = await usersCollection();
  const updated = await col.findOneAndUpdate(
    { _id: new ObjectId(userId) },
    {
      $set: {
        stripe_customer_id: input.customerId,
        stripe_subscription_id: input.subscriptionId,
        subscription_details: {
          status: "active" as const,
          plan: "Digital",
          amount: 5,
          currency: "GBP",
          renews_at: input.renewsAt,
        },
        updated_at: new Date(),
      },
    },
    { returnDocument: "after" }
  );
  if (!updated?._id) return null;
  return toPublicUser({ ...updated, _id: updated._id });
}

export async function setSubscriptionByStripeId(
  subscriptionId: string,
  status: "active" | "cancelled",
  renewsAt: string | null
) {
  const col = await usersCollection();
  const existing = await col.findOne({ stripe_subscription_id: subscriptionId });
  if (!existing?._id) return null;
  const updated = await col.findOneAndUpdate(
    { _id: existing._id },
    {
      $set: {
        subscription_details: {
          status,
          plan: "Digital",
          amount: 5,
          currency: "GBP",
          renews_at: status === "active" ? renewsAt : null,
        },
        updated_at: new Date(),
      },
    },
    { returnDocument: "after" }
  );
  if (!updated?._id) return null;
  return toPublicUser({ ...updated, _id: updated._id });
}
