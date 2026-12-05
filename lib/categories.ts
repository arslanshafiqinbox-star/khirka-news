import { ObjectId, type Collection } from "mongodb";
import { getDb } from "@/lib/mongodb";

const DB_NAME = "khirka";

export type CategoryRecord = {
  id: string;
  name: string;
};

export type CategoryInput = {
  name?: string;
};

type CategoryDoc = { _id?: ObjectId; name: string };

async function categoriesCollection(): Promise<Collection<CategoryDoc>> {
  const db = await getDb(DB_NAME);
  const exists = await db.listCollections({ name: "categories" }).hasNext();
  if (!exists) await db.createCollection("categories");
  return db.collection<CategoryDoc>("categories");
}

function serialize(doc: CategoryDoc & { _id: ObjectId }): CategoryRecord {
  return { id: doc._id.toHexString(), name: doc.name ?? "" };
}

function parseCategory(input: CategoryInput): { name: string } | { error: string; status: number } {
  const name = input.name?.trim() ?? "";
  if (!name) return { error: "name is required", status: 400 };
  return { name };
}

export async function listCategories(): Promise<CategoryRecord[]> {
  const col = await categoriesCollection();
  const docs = await col.find({}).sort({ name: 1 }).toArray();
  return docs.map((doc) => serialize({ ...doc, _id: doc._id! }));
}

export async function getCategory(id: string): Promise<CategoryRecord | null> {
  if (!ObjectId.isValid(id)) return null;
  const col = await categoriesCollection();
  const doc = await col.findOne({ _id: new ObjectId(id) });
  if (!doc?._id) return null;
  return serialize({ ...doc, _id: doc._id });
}

export async function createCategory(
  input: CategoryInput
): Promise<CategoryRecord | { error: string; status: number }> {
  const parsed = parseCategory(input);
  if ("error" in parsed) return parsed;
  const col = await categoriesCollection();
  const result = await col.insertOne({ ...parsed });
  return serialize({ ...parsed, _id: result.insertedId });
}

export async function updateCategory(
  id: string,
  input: CategoryInput
): Promise<CategoryRecord | { error: string; status: number }> {
  if (!ObjectId.isValid(id)) return { error: "invalid id", status: 400 };
  const parsed = parseCategory(input);
  if ("error" in parsed) return parsed;
  const col = await categoriesCollection();
  const updated = await col.findOneAndUpdate({ _id: new ObjectId(id) }, { $set: parsed }, { returnDocument: "after" });
  if (!updated?._id) return { error: "category not found", status: 404 };
  return serialize({ ...updated, _id: updated._id });
}

export async function deleteCategory(id: string): Promise<{ ok: true } | { error: string; status: number }> {
  if (!ObjectId.isValid(id)) return { error: "invalid id", status: 400 };
  const db = await getDb(DB_NAME);
  const used = await db.collection("products").countDocuments({ category_id: id });
  if (used > 0) return { error: "category is used by a product", status: 400 };
  const col = await categoriesCollection();
  const result = await col.deleteOne({ _id: new ObjectId(id) });
  if (result.deletedCount === 0) return { error: "category not found", status: 404 };
  return { ok: true };
}
