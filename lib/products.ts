import { ObjectId, type Collection } from "mongodb";
import { getCategory, listCategories } from "@/lib/categories";
import { getDb } from "@/lib/mongodb";

const DB_NAME = "khirka";

export type ProductRecord = {
  id: string;
  title: string;
  price: number;
  description: string;
  product: string;
  image_url: string;
  listing_no: number;
  category_id: string;
  category: string;
};

export type ProductInput = {
  title?: string;
  price?: number | string;
  description?: string;
  product?: string;
  image_url?: string;
  listing_no?: number | string;
  category_id?: string;
};

type ProductDoc = Omit<ProductRecord, "id" | "category"> & { _id?: ObjectId };
type ParsedProduct = Omit<ProductRecord, "id" | "category">;

async function productsCollection(): Promise<Collection<ProductDoc>> {
  const db = await getDb(DB_NAME);
  const exists = await db.listCollections({ name: "products" }).hasNext();
  if (!exists) await db.createCollection("products");
  const col = db.collection<ProductDoc>("products");
  const indexes = await col.indexes();
  const globalListing = indexes.find(
    (index) => index.unique && index.key?.listing_no === 1 && index.key.category_id == null
  );
  if (globalListing?.name) await col.dropIndex(globalListing.name);
  await col.createIndex({ category_id: 1, listing_no: 1 }, { unique: true });
  return col;
}

function serialize(doc: ProductDoc & { _id: ObjectId }, category = ""): ProductRecord {
  return {
    id: doc._id.toHexString(),
    title: doc.title ?? "",
    price: typeof doc.price === "number" ? doc.price : 0,
    description: doc.description ?? "",
    product: doc.product ?? "",
    image_url: doc.image_url ?? "",
    listing_no: typeof doc.listing_no === "number" ? doc.listing_no : 0,
    category_id: doc.category_id ?? "",
    category,
  };
}

async function parseProduct(input: ProductInput): Promise<ParsedProduct | { error: string; status: number }> {
  const title = input.title?.trim() ?? "";
  const description = input.description?.trim() ?? "";
  const product = input.product?.trim() ?? "";
  const image = input.image_url?.trim() ?? "";
  const categoryId = input.category_id?.trim() ?? "";
  const price = Number(input.price);
  const listing = Number(input.listing_no);

  if (!title) return { error: "title is required", status: 400 };
  if (!categoryId || !ObjectId.isValid(categoryId)) return { error: "category is required", status: 400 };
  if (!(await getCategory(categoryId))) return { error: "category not found", status: 400 };
  if (!Number.isFinite(price) || price < 0) return { error: "price must be a number", status: 400 };
  if (!Number.isInteger(listing) || listing < 1) {
    return { error: "listing number starts at 1 in each category", status: 400 };
  }
  if (image && !/^(https?:\/\/|\/(?!\/)|data:image\/)/i.test(image)) {
    return { error: "image url must be a link or an image", status: 400 };
  }

  return {
    title,
    price,
    description,
    product,
    image_url: image,
    listing_no: listing,
    category_id: categoryId,
  };
}

async function withCategory(doc: ProductDoc & { _id: ObjectId }, names?: Map<string, string>) {
  const category = names
    ? names.get(doc.category_id ?? "") ?? ""
    : doc.category_id
      ? (await getCategory(doc.category_id))?.name ?? ""
      : "";
  return serialize(doc, category);
}

export async function listProducts(): Promise<ProductRecord[]> {
  const col = await productsCollection();
  const [docs, categories] = await Promise.all([col.find({}).toArray(), listCategories()]);
  const names = new Map(categories.map((item) => [item.id, item.name]));
  const products = await Promise.all(docs.map((doc) => withCategory({ ...doc, _id: doc._id! }, names)));
  return products.sort(
    (a, b) => a.category.localeCompare(b.category) || a.listing_no - b.listing_no || a.title.localeCompare(b.title)
  );
}

export async function getProduct(id: string): Promise<ProductRecord | null> {
  if (!ObjectId.isValid(id)) return null;
  const col = await productsCollection();
  const doc = await col.findOne({ _id: new ObjectId(id) });
  if (!doc?._id) return null;
  return withCategory({ ...doc, _id: doc._id });
}

async function listingTaken(col: Collection<ProductDoc>, categoryId: string, listingNo: number, exceptId?: string) {
  const existing = await col.findOne({ category_id: categoryId, listing_no: listingNo });
  if (!existing?._id) return false;
  return existing._id.toHexString() !== exceptId;
}

export async function createProduct(
  input: ProductInput
): Promise<ProductRecord | { error: string; status: number }> {
  const parsed = await parseProduct(input);
  if ("error" in parsed) return parsed;
  const col = await productsCollection();
  if (await listingTaken(col, parsed.category_id, parsed.listing_no)) {
    return { error: "listing number is already used in this category", status: 400 };
  }
  const result = await col.insertOne({ ...parsed });
  return withCategory({ ...parsed, _id: result.insertedId });
}

export async function updateProduct(
  id: string,
  input: ProductInput
): Promise<ProductRecord | { error: string; status: number }> {
  if (!ObjectId.isValid(id)) return { error: "invalid id", status: 400 };
  const parsed = await parseProduct(input);
  if ("error" in parsed) return parsed;
  const col = await productsCollection();
  if (await listingTaken(col, parsed.category_id, parsed.listing_no, id)) {
    return { error: "listing number is already used in this category", status: 400 };
  }
  const updated = await col.findOneAndUpdate({ _id: new ObjectId(id) }, { $set: parsed }, { returnDocument: "after" });
  if (!updated?._id) return { error: "product not found", status: 404 };
  return withCategory({ ...updated, _id: updated._id });
}

export async function deleteProduct(id: string): Promise<{ ok: true } | { error: string; status: number }> {
  if (!ObjectId.isValid(id)) return { error: "invalid id", status: 400 };
  const col = await productsCollection();
  const result = await col.deleteOne({ _id: new ObjectId(id) });
  if (result.deletedCount === 0) return { error: "product not found", status: 404 };
  return { ok: true };
}
