import { ObjectId, type Collection } from "mongodb";
import { getDb } from "@/lib/mongodb";

const DB_NAME = "khirka";

export type LinkRecord = {
  id: string;
  name: string;
  heading: string;
  sub_heading: string;
  ranking: number;
};

export type LinkInput = {
  name?: string;
  heading?: string;
  sub_heading?: string;
  ranking?: number | string;
};

type LinkDoc = {
  _id?: ObjectId;
  name: string;
  heading: string;
  sub_heading: string;
  ranking: number;
};

type ParsedLink = {
  name: string;
  heading: string;
  sub_heading: string;
  ranking: number;
};

async function linksCollection(): Promise<Collection<LinkDoc>> {
  const db = await getDb(DB_NAME);
  const exists = await db.listCollections({ name: "links" }).hasNext();
  if (!exists) await db.createCollection("links");
  return db.collection<LinkDoc>("links");
}

function serialize(doc: LinkDoc & { _id: ObjectId }): LinkRecord {
  return {
    id: doc._id.toHexString(),
    name: doc.name,
    heading: doc.heading ?? "",
    sub_heading: doc.sub_heading ?? "",
    ranking: typeof doc.ranking === "number" ? doc.ranking : 0,
  };
}

function parseLink(input: LinkInput): ParsedLink | { error: string; status: number } {
  const name = input.name?.trim() ?? "";
  const heading = input.heading?.trim() ?? "";
  const subHeading = input.sub_heading?.trim() ?? "";
  if (input.ranking === undefined || input.ranking === "") {
    return { error: "ranking is required", status: 400 };
  }
  const ranking = Number(input.ranking);
  if (!name) return { error: "name is required", status: 400 };
  if (!heading) return { error: "heading is required", status: 400 };
  if (!Number.isInteger(ranking)) return { error: "ranking must be a whole number", status: 400 };
  return { name, heading, sub_heading: subHeading, ranking };
}

export async function listLinks(): Promise<LinkRecord[]> {
  const col = await linksCollection();
  const docs = await col.find({}).sort({ ranking: 1, name: 1 }).toArray();
  return docs.map((doc) => serialize({ ...doc, _id: doc._id! }));
}

export async function getLink(id: string): Promise<LinkRecord | null> {
  if (!ObjectId.isValid(id)) return null;
  const col = await linksCollection();
  const doc = await col.findOne({ _id: new ObjectId(id) });
  if (!doc?._id) return null;
  return serialize({ ...doc, _id: doc._id });
}

export async function createLink(input: LinkInput): Promise<LinkRecord | { error: string; status: number }> {
  const parsed = parseLink(input);
  if ("error" in parsed) return parsed;
  const col = await linksCollection();
  const result = await col.insertOne({ ...parsed });
  return serialize({ ...parsed, _id: result.insertedId });
}

export async function updateLink(
  id: string,
  input: LinkInput
): Promise<LinkRecord | { error: string; status: number }> {
  if (!ObjectId.isValid(id)) return { error: "invalid id", status: 400 };
  const parsed = parseLink(input);
  if ("error" in parsed) return parsed;
  const col = await linksCollection();
  const updated = await col.findOneAndUpdate(
    { _id: new ObjectId(id) },
    { $set: parsed },
    { returnDocument: "after" }
  );
  if (!updated?._id) return { error: "link not found", status: 404 };
  return serialize({ ...updated, _id: updated._id });
}

export async function deleteLink(id: string): Promise<{ ok: true } | { error: string; status: number }> {
  if (!ObjectId.isValid(id)) return { error: "invalid id", status: 400 };
  const col = await linksCollection();
  const result = await col.deleteOne({ _id: new ObjectId(id) });
  if (result.deletedCount === 0) return { error: "link not found", status: 404 };
  return { ok: true };
}
