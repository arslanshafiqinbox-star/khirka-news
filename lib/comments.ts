import { randomBytes } from "node:crypto";
import { ObjectId, type Collection } from "mongodb";
import { cookies } from "next/headers";
import { getArticle } from "@/lib/articles";
import { getDb } from "@/lib/mongodb";
import { sessionUserId } from "@/lib/session";
import { findUserRecordById } from "@/lib/users";

const DB_NAME = "khirka";
export const VOTER_COOKIE = "khirka_voter";

export type CommentStatus = "pending" | "approved" | "rejected";
export type Reaction = "like" | "dislike";

export type PublicComment = {
  id: string;
  author: string;
  body: string;
  created_at: string;
  status: CommentStatus;
  likes: number;
  dislikes: number;
  reaction: Reaction | null;
  replies: PublicComment[];
};

export type CommentViewer = {
  userId: string | null;
  moderate: boolean;
  voterKey: string | null;
};

type CommentDoc = {
  _id?: ObjectId;
  user_id: ObjectId;
  article_id: string;
  body: string;
  created_at: Date;
  parent_id?: ObjectId | null;
  status?: CommentStatus;
  likes?: string[];
  dislikes?: string[];
};

export type AdminComment = {
  id: string;
  article_id: string;
  article_title: string;
  article_href: string;
  author: string;
  body: string;
  status: CommentStatus;
  created_at: string;
};

function statusOf(doc: CommentDoc): CommentStatus {
  if (doc.status === "pending" || doc.status === "approved" || doc.status === "rejected") return doc.status;
  return "approved";
}

async function commentsCollection(): Promise<Collection<CommentDoc>> {
  const db = await getDb(DB_NAME);
  const exists = await db.listCollections({ name: "comments" }).hasNext();
  if (!exists) await db.createCollection("comments");
  const col = db.collection<CommentDoc>("comments");
  await col.createIndex({ article_id: 1, created_at: 1 });
  return col;
}

export function isModerator(role: string | null | undefined) {
  return role === "admin" || role === "superadmin";
}

export async function commentViewer(): Promise<CommentViewer> {
  const userId = await sessionUserId();
  const record = userId ? await findUserRecordById(userId) : null;
  const jar = await cookies();
  const voter = jar.get(VOTER_COOKIE)?.value ?? "";
  const guest = /^[a-f0-9]{32}$/i.test(voter) ? `guest:${voter}` : null;
  return {
    userId: record?._id?.toHexString() ?? null,
    moderate: isModerator(record?.role),
    voterKey: record?._id ? `user:${record._id.toHexString()}` : guest,
  };
}

function canSee(doc: CommentDoc, viewer: CommentViewer) {
  if (statusOf(doc) === "approved") return true;
  if (!viewer.userId) return false;
  if (viewer.moderate) return true;
  return doc.user_id.toHexString() === viewer.userId;
}

function reactionOf(doc: CommentDoc, voterKey: string | null): Reaction | null {
  if (!voterKey) return null;
  if ((doc.likes ?? []).includes(voterKey)) return "like";
  if ((doc.dislikes ?? []).includes(voterKey)) return "dislike";
  return null;
}

async function authorNames(ids: ObjectId[]) {
  const db = await getDb(DB_NAME);
  const docs = await db
    .collection<{ _id: ObjectId; name?: string; username?: string }>("users")
    .find({ _id: { $in: ids } })
    .project({ name: 1, username: 1 })
    .toArray();
  return new Map(docs.map((doc) => [doc._id.toHexString(), doc.name?.trim() || doc.username || "Reader"]));
}

function toPublic(doc: CommentDoc & { _id: ObjectId }, names: Map<string, string>, viewer: CommentViewer, replies: PublicComment[]): PublicComment {
  return {
    id: doc._id.toHexString(),
    author: names.get(doc.user_id.toHexString()) || "Reader",
    body: doc.body,
    created_at: doc.created_at.toISOString(),
    status: statusOf(doc),
    likes: (doc.likes ?? []).length,
    dislikes: (doc.dislikes ?? []).length,
    reaction: reactionOf(doc, viewer.voterKey),
    replies,
  };
}

export async function listArticleComments(articleId: string, viewer: CommentViewer): Promise<PublicComment[]> {
  const col = await commentsCollection();
  const docs = await col.find({ article_id: articleId }).sort({ created_at: 1 }).toArray();
  const names = await authorNames(docs.map((doc) => doc.user_id));
  const byParent = new Map<string, (CommentDoc & { _id: ObjectId })[]>();
  const tops: (CommentDoc & { _id: ObjectId })[] = [];
  for (const doc of docs) {
    if (!doc._id) continue;
    const full = { ...doc, _id: doc._id };
    const parent = doc.parent_id?.toHexString();
    if (!parent) tops.push(full);
    else {
      const list = byParent.get(parent) ?? [];
      list.push(full);
      byParent.set(parent, list);
    }
  }
  return tops.flatMap((doc) => {
    if (!canSee(doc, viewer)) return [];
    const replies = (byParent.get(doc._id.toHexString()) ?? []).flatMap((reply) =>
      canSee(reply, viewer) ? [toPublic(reply, names, viewer, [])] : []
    );
    return [toPublic(doc, names, viewer, replies)];
  });
}

export async function createComment(input: {
  articleId: string;
  userId: string;
  body: string;
  parentId?: string | null;
}): Promise<PublicComment | { error: string; status: number }> {
  const body = input.body.trim();
  if (!body) return { error: "Write a comment.", status: 400 };
  if (body.length > 2000) return { error: "Keep the comment under 2000 characters.", status: 400 };
  if (!ObjectId.isValid(input.userId)) return { error: "Sign in to comment.", status: 401 };
  const user = await findUserRecordById(input.userId);
  if (!user) return { error: "Sign in to comment.", status: 401 };
  if (!user.username) return { error: "Choose a username before commenting.", status: 403 };
  if (!(await getArticle(input.articleId))) return { error: "Article not found.", status: 404 };

  let parentId: ObjectId | null = null;
  if (input.parentId) {
    if (!ObjectId.isValid(input.parentId)) return { error: "That comment is not available to reply to.", status: 400 };
    const col = await commentsCollection();
    const parent = await col.findOne({ _id: new ObjectId(input.parentId), article_id: input.articleId });
    if (!parent || parent.parent_id || statusOf(parent) !== "approved") {
      return { error: "That comment is not available to reply to.", status: 400 };
    }
    parentId = parent._id ?? null;
  }

  const col = await commentsCollection();
  const created_at = new Date();
  const result = await col.insertOne({
    user_id: user._id,
    article_id: input.articleId,
    body,
    created_at,
    parent_id: parentId,
    status: "pending",
    likes: [],
    dislikes: [],
  });
  return {
    id: result.insertedId.toHexString(),
    author: user.name?.trim() || user.username,
    body,
    created_at: created_at.toISOString(),
    status: "pending",
    likes: 0,
    dislikes: 0,
    reaction: null,
    replies: [],
  };
}

export async function reactToComment(
  commentId: string,
  reaction: Reaction,
  voterKey: string
): Promise<{ likes: number; dislikes: number; reaction: Reaction | null } | { error: string; status: number }> {
  if (!ObjectId.isValid(commentId)) return { error: "Comment not found.", status: 404 };
  if (reaction !== "like" && reaction !== "dislike") return { error: "Choose like or dislike.", status: 400 };
  const col = await commentsCollection();
  const doc = await col.findOne({ _id: new ObjectId(commentId) });
  if (!doc?._id) return { error: "Comment not found.", status: 404 };

  const likes = new Set(doc.likes ?? []);
  const dislikes = new Set(doc.dislikes ?? []);
  if (reaction === "like") {
    if (likes.has(voterKey)) likes.delete(voterKey);
    else {
      likes.add(voterKey);
      dislikes.delete(voterKey);
    }
  } else if (dislikes.has(voterKey)) {
    dislikes.delete(voterKey);
  } else {
    dislikes.add(voterKey);
    likes.delete(voterKey);
  }

  const nextLikes = [...likes];
  const nextDislikes = [...dislikes];
  await col.updateOne({ _id: doc._id }, { $set: { likes: nextLikes, dislikes: nextDislikes } });
  const chosen: Reaction | null = nextLikes.includes(voterKey) ? "like" : nextDislikes.includes(voterKey) ? "dislike" : null;
  return { likes: nextLikes.length, dislikes: nextDislikes.length, reaction: chosen };
}

export async function ensureVoterKey(existing: string | null) {
  if (existing) return { key: existing, cookie: null as string | null };
  const cookie = randomBytes(16).toString("hex");
  return { key: `guest:${cookie}`, cookie };
}

export async function setCommentStatus(
  commentId: string,
  status: string
): Promise<{ id: string; status: CommentStatus } | { error: string; status: number }> {
  if (status !== "approved" && status !== "rejected") {
    return { error: "Choose approve or disapprove.", status: 400 };
  }
  if (!ObjectId.isValid(commentId)) return { error: "Comment not found.", status: 404 };
  const col = await commentsCollection();
  const updated = await col.findOneAndUpdate(
    { _id: new ObjectId(commentId) },
    { $set: { status } },
    { returnDocument: "after" }
  );
  if (!updated?._id) return { error: "Comment not found.", status: 404 };
  return { id: updated._id.toHexString(), status };
}

export async function listAdminComments(): Promise<AdminComment[]> {
  const col = await commentsCollection();
  const docs = await col.find({}).sort({ created_at: -1 }).limit(200).toArray();
  const names = await authorNames(docs.map((doc) => doc.user_id));
  const articleIds = [...new Set(docs.map((doc) => doc.article_id))].flatMap((id) =>
    ObjectId.isValid(id) ? [new ObjectId(id)] : []
  );
  const db = await getDb(DB_NAME);
  const articles = await db
    .collection<{ _id: ObjectId; heading?: string; link_id?: string }>("articles")
    .find({ _id: { $in: articleIds } })
    .project({ heading: 1, link_id: 1 })
    .toArray();
  const byArticle = new Map(articles.map((article) => [article._id.toHexString(), article]));

  return docs.flatMap((doc) => {
    if (!doc._id) return [];
    const article = byArticle.get(doc.article_id);
    const linkId = article?.link_id ?? "";
    return [
      {
        id: doc._id.toHexString(),
        article_id: doc.article_id,
        article_title: article?.heading || "Article",
        article_href: linkId ? `/section/${linkId}/${doc.article_id}` : "",
        author: names.get(doc.user_id.toHexString()) || "Reader",
        body: doc.body,
        status: statusOf(doc),
        created_at: doc.created_at.toISOString(),
      },
    ];
  });
}
