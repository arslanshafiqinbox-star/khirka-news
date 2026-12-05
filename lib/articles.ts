import { ObjectId, type Collection } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { getLink } from "@/lib/links";
import { sanitizeRichHtml } from "@/lib/rich-html";

const DB_NAME = "khirka";

export type ArticleRecord = {
  id: string;
  link: string;
  link_id: string;
  heading: string;
  sub_heading: string;
  author: string;
  speaker_info: string;
  date: string;
  time_to_read: string;
  image_url: string;
  message: string;
  message_by: string;
  primary_text: string;
  secondary_text: string;
  tags: string[];
};

export type ArticleInput = {
  link?: string;
  link_id?: string;
  heading?: string;
  sub_heading?: string;
  author?: string;
  speaker_info?: string;
  date?: string;
  time_to_read?: string;
  image_url?: string;
  message?: string;
  message_by?: string;
  primary_text?: string;
  secondary_text?: string;
  tags?: unknown;
};

type ArticleDoc = Omit<ArticleRecord, "id"> & { _id?: ObjectId };

type ParsedArticle = Omit<ArticleRecord, "id">;

async function articlesCollection(): Promise<Collection<ArticleDoc>> {
  const db = await getDb(DB_NAME);
  const exists = await db.listCollections({ name: "articles" }).hasNext();
  if (!exists) await db.createCollection("articles");
  const col = db.collection<ArticleDoc>("articles");
  await col.createIndex({ link_id: 1, date: -1 });
  return col;
}

function serialize(doc: ArticleDoc & { _id: ObjectId }): ArticleRecord {
  return {
    id: doc._id.toHexString(),
    link: doc.link ?? "",
    link_id: doc.link_id ?? "",
    heading: doc.heading ?? "",
    sub_heading: doc.sub_heading ?? "",
    author: doc.author ?? "",
    speaker_info: doc.speaker_info ?? "",
    date: doc.date ?? "",
    time_to_read: doc.time_to_read ?? "",
    image_url: doc.image_url ?? "",
    message: doc.message ?? "",
    message_by: doc.message_by ?? "",
    primary_text: doc.primary_text ?? "",
    secondary_text: doc.secondary_text ?? "",
    tags: Array.isArray(doc.tags) ? doc.tags.filter((tag) => typeof tag === "string") : [],
  };
}

function parseTags(value: unknown): string[] | { error: string; status: number } {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) return { error: "tags must be a list", status: 400 };
  const tags: string[] = [];
  for (const item of value) {
    if (typeof item !== "string") return { error: "tags must be a list of text", status: 400 };
    const tag = item.trim();
    if (tag && !tags.includes(tag)) tags.push(tag);
  }
  return tags;
}

async function parseArticle(input: ArticleInput): Promise<ParsedArticle | { error: string; status: number }> {
  const linkId = input.link_id?.trim() ?? "";
  const heading = input.heading?.trim() ?? "";
  const date = input.date?.trim() ?? "";
  if (!linkId || !ObjectId.isValid(linkId)) return { error: "link is required", status: 400 };
  if (!heading) return { error: "heading is required", status: 400 };
  if (date && Number.isNaN(Date.parse(date))) return { error: "date must be a date", status: 400 };

  const tags = parseTags(input.tags);
  if ("error" in tags) return tags;

  const linked = await getLink(linkId);
  if (!linked) return { error: "link not found", status: 400 };

  return {
    link: linked.name,
    link_id: linkId,
    heading,
    sub_heading: input.sub_heading?.trim() ?? "",
    author: input.author?.trim() ?? "",
    speaker_info: input.speaker_info?.trim() ?? "",
    date,
    time_to_read: input.time_to_read?.trim() ?? "",
    image_url: input.image_url?.trim() ?? "",
    message: input.message?.trim() ?? "",
    message_by: input.message_by?.trim() ?? "",
    primary_text: sanitizeRichHtml(input.primary_text ?? ""),
    secondary_text: sanitizeRichHtml(input.secondary_text ?? ""),
    tags,
  };
}

export async function listArticles(): Promise<ArticleRecord[]> {
  const col = await articlesCollection();
  const docs = await col.find({}).sort({ date: -1, heading: 1 }).toArray();
  return docs.map((doc) => serialize({ ...doc, _id: doc._id! }));
}

export async function listArticlesByLink(linkId: string): Promise<ArticleRecord[]> {
  if (!ObjectId.isValid(linkId)) return [];
  const col = await articlesCollection();
  const docs = await col.find({ link_id: linkId }).sort({ date: -1, heading: 1 }).toArray();
  return docs.map((doc) => serialize({ ...doc, _id: doc._id! }));
}

export type ArticleCard = {
  id: string;
  link_id: string;
  image_url: string;
  heading: string;
  sub_heading: string;
  author: string;
  date: string;
  time_to_read: string;
};

export async function listArticleCards(linkId: string): Promise<ArticleCard[]> {
  const articles = await listArticlesByLink(linkId);
  return articles.map((article) => ({
    id: article.id,
    link_id: article.link_id,
    image_url: article.image_url,
    heading: article.heading,
    sub_heading: article.sub_heading,
    author: article.author,
    date: article.date,
    time_to_read: article.time_to_read,
  }));
}

export async function savedArticleLinks(ids: string[]) {
  const valid = ids.filter((id) => ObjectId.isValid(id));
  if (!valid.length) return [];
  const col = await articlesCollection();
  const docs = await col.find({ _id: { $in: valid.map((id) => new ObjectId(id)) } }).toArray();
  const byId = new Map(docs.flatMap((doc) => (doc._id ? [[doc._id.toHexString(), doc] as const] : [])));
  return valid.flatMap((id) => {
    const doc = byId.get(id);
    if (!doc) return [];
    return [{ id, title: doc.heading, section: doc.link, href: `/section/${doc.link_id}/${id}` }];
  });
}

export async function getArticle(id: string): Promise<ArticleRecord | null> {
  if (!ObjectId.isValid(id)) return null;
  const col = await articlesCollection();
  const doc = await col.findOne({ _id: new ObjectId(id) });
  if (!doc?._id) return null;
  return serialize({ ...doc, _id: doc._id });
}

export async function createArticle(
  input: ArticleInput
): Promise<ArticleRecord | { error: string; status: number }> {
  const parsed = await parseArticle(input);
  if ("error" in parsed) return parsed;
  const col = await articlesCollection();
  const result = await col.insertOne({ ...parsed });
  return serialize({ ...parsed, _id: result.insertedId });
}

export async function updateArticle(
  id: string,
  input: ArticleInput
): Promise<ArticleRecord | { error: string; status: number }> {
  if (!ObjectId.isValid(id)) return { error: "invalid id", status: 400 };
  const parsed = await parseArticle(input);
  if ("error" in parsed) return parsed;
  const col = await articlesCollection();
  const updated = await col.findOneAndUpdate(
    { _id: new ObjectId(id) },
    { $set: parsed },
    { returnDocument: "after" }
  );
  if (!updated?._id) return { error: "article not found", status: 404 };
  return serialize({ ...updated, _id: updated._id });
}

export async function deleteArticle(id: string): Promise<{ ok: true } | { error: string; status: number }> {
  if (!ObjectId.isValid(id)) return { error: "invalid id", status: 400 };
  const col = await articlesCollection();
  const result = await col.deleteOne({ _id: new ObjectId(id) });
  if (result.deletedCount === 0) return { error: "article not found", status: 404 };
  return { ok: true };
}
