"use client";

import Link from "next/link";
import { useState } from "react";
import type { PublicComment } from "@/lib/comments";

const reactButton =
  "border border-[#0E0E0E]/25 px-3 py-1.5 text-[11.5px] font-semibold tracking-[0.12em] text-[#0E0E0E]/70 uppercase hover:border-[#0E0E0E] hover:text-[#0E0E0E] disabled:opacity-50";
const active = "border-[#A6342A] bg-[#A6342A]/10 text-[#A6342A]";
const field =
  "w-full resize-y border border-[#0E0E0E]/25 bg-transparent px-3 py-2.5 font-[family-name:var(--font-fraunces)] text-[15px] outline-none focus:border-[#0E0E0E]";

export default function Comments({
  articleId,
  initial,
  signedIn,
  username,
}: {
  articleId: string;
  initial: PublicComment[];
  signedIn: boolean;
  username: string | null;
}) {
  const [comments, setComments] = useState(initial);
  const [draft, setDraft] = useState("");
  const [replyFor, setReplyFor] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState("");

  const canPost = signedIn && Boolean(username);

  async function publish(body: string, parentId?: string) {
    setError("");
    setPending(parentId || "new");
    try {
      const response = await fetch(`/api/articles/${articleId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body, parent_id: parentId ?? null }),
      });
      const payload = (await response.json()) as { ok?: boolean; comment?: PublicComment; message?: string };
      if (!response.ok || !payload.comment) {
        setError(payload.message || "Could not post that comment.");
        return;
      }
      if (parentId) {
        setComments((current) =>
          mapComment(current, parentId, (comment) => ({ ...comment, replies: [...comment.replies, payload.comment!] }))
        );
        setReplyDraft("");
        setReplyFor(null);
      } else {
        setComments((current) => [...current, payload.comment!]);
        setDraft("");
      }
    } catch {
      setError("Could not reach Khirka.");
    } finally {
      setPending("");
    }
  }

  async function react(id: string, reaction: "like" | "dislike") {
    setError("");
    setPending(id);
    try {
      const response = await fetch(`/api/comments/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reaction }),
      });
      const payload = (await response.json()) as {
        ok?: boolean;
        likes?: number;
        dislikes?: number;
        reaction?: "like" | "dislike" | null;
        message?: string;
      };
      if (!response.ok || payload.likes == null || payload.dislikes == null) {
        setError(payload.message || "Could not record that.");
        return;
      }
      setComments((current) =>
        mapComment(current, id, (comment) => ({
          ...comment,
          likes: payload.likes!,
          dislikes: payload.dislikes!,
          reaction: payload.reaction ?? null,
        }))
      );
    } catch {
      setError("Could not reach Khirka.");
    } finally {
      setPending("");
    }
  }

  function startReply(id: string) {
    if (!signedIn) {
      window.location.assign("/sign-in");
      return;
    }
    if (!username) {
      window.location.assign("/account");
      return;
    }
    setReplyFor((current) => (current === id ? null : id));
    setReplyDraft("");
  }

  return (
    <section className="mt-16 border-t-2 border-[#0E0E0E] pt-8" aria-label="Comments">
      <h2 className="border-b-2 border-[#0E0E0E] pb-3 font-[family-name:var(--font-anton)] text-[clamp(36px,5vw,52px)] leading-[0.9] font-normal tracking-[0.01em] uppercase">
        Comments ({countComments(comments)})
      </h2>
      <div className="mt-2">
        {comments.length === 0 ? (
          <p className="py-6 text-[15px] text-[#0E0E0E]/60">Be the first to comment.</p>
        ) : (
          comments.map((comment) => (
            <CommentCard
              key={comment.id}
              comment={comment}
              pending={pending}
              replyFor={replyFor}
              replyDraft={replyDraft}
              canPost={canPost}
              onReact={react}
              onReply={startReply}
              onReplyDraft={setReplyDraft}
              onPublishReply={(parentId) => publish(replyDraft, parentId)}
            />
          ))
        )}
      </div>

      {canPost ? (
        <form
          className="mt-8 max-w-[520px]"
          onSubmit={(event) => {
            event.preventDefault();
            void publish(draft);
          }}
        >
          <h3 className="font-[family-name:var(--font-anton)] text-[21px] leading-[0.95] font-normal tracking-[0.01em] uppercase">
            Leave a comment
          </h3>
          <p className="mt-2 text-[12px] tracking-[0.06em] text-[#0E0E0E]/50">
            Commenting as <strong className="font-semibold text-[#0E0E0E]">@{username}</strong>
          </p>
          <textarea
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Write your comment"
            required
            className={`${field} mt-3 min-h-20`}
          />
          <button
            type="submit"
            disabled={pending === "new"}
            className="mt-3 bg-[#0E0E0E] px-4 py-2.5 text-[11.5px] font-semibold tracking-[0.14em] text-[#F4EFE4] uppercase hover:bg-[#A6342A] disabled:opacity-60"
          >
            {pending === "new" ? "Posting" : "Post comment"}
          </button>
          <p className="mt-2 text-[12px] tracking-[0.06em] text-[#0E0E0E]/50">
            All comments and replies are checked before they appear publicly.
          </p>
        </form>
      ) : (
        <div className="mt-8 border border-[#0E0E0E]/20 px-6 py-7 text-center">
          <p className="font-[family-name:var(--font-fraunces)] text-[16px] text-[#0E0E0E]/70 italic">
            {signedIn
              ? "Choose a username in your account to start commenting."
              : "Sign in to comment or reply. Anyone can like or dislike."}
          </p>
          <Link
            href={signedIn ? "/account" : "/sign-in"}
            className="mt-4 inline-block bg-[#0E0E0E] px-4 py-2.5 text-[11.5px] font-semibold tracking-[0.14em] text-[#F4EFE4] uppercase hover:bg-[#A6342A]"
          >
            {signedIn ? "Set up your username" : "Sign in"}
          </Link>
        </div>
      )}
      {error ? <p className="mt-3 text-[13px] text-[#A6342A]">{error}</p> : null}
    </section>
  );
}

function CommentCard({
  comment,
  pending,
  replyFor,
  replyDraft,
  canPost,
  onReact,
  onReply,
  onReplyDraft,
  onPublishReply,
  reply,
}: {
  comment: PublicComment;
  pending: string;
  replyFor: string | null;
  replyDraft: string;
  canPost: boolean;
  onReact: (id: string, reaction: "like" | "dislike") => void;
  onReply: (id: string) => void;
  onReplyDraft: (value: string) => void;
  onPublishReply: (parentId: string) => void;
  reply?: boolean;
}) {
  const busy = pending === comment.id;
  return (
    <article className={reply ? "mt-4 border-l-2 border-[#0E0E0E]/20 py-4 pl-[18px]" : "border-b border-[#0E0E0E]/15 py-5"}>
      <header className="flex flex-wrap items-baseline gap-3">
        <span className="text-[13.5px] font-bold">{comment.author}</span>
        <time className="text-[12px] tracking-[0.04em] text-[#0E0E0E]/50" dateTime={comment.created_at}>
          {ago(comment.created_at)}
        </time>
        {comment.status === "pending" ? (
          <span className="border border-[#A6342A] px-2 py-0.5 text-[11px] text-[#A6342A] italic">Awaiting moderation</span>
        ) : null}
        {comment.status === "rejected" ? (
          <span className="border border-[#A6342A] px-2 py-0.5 text-[11px] text-[#A6342A] italic">Not approved</span>
        ) : null}
      </header>
      <p className="mt-2 font-[family-name:var(--font-fraunces)] text-[16px] leading-relaxed">{comment.body}</p>
      <div className="mt-2.5 flex flex-wrap gap-2.5">
        <button
          type="button"
          disabled={busy}
          onClick={() => onReact(comment.id, "like")}
          className={`${reactButton} ${comment.reaction === "like" ? active : ""}`}
        >
          Like ({comment.likes})
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => onReact(comment.id, "dislike")}
          className={`${reactButton} ${comment.reaction === "dislike" ? active : ""}`}
        >
          Dislike ({comment.dislikes})
        </button>
        {reply ? null : (
          <button type="button" onClick={() => onReply(comment.id)} className={reactButton}>
            Reply
          </button>
        )}
      </div>
      {comment.replies.map((item) => (
        <CommentCard
          key={item.id}
          comment={item}
          pending={pending}
          replyFor={replyFor}
          replyDraft={replyDraft}
          canPost={canPost}
          onReact={onReact}
          onReply={onReply}
          onReplyDraft={onReplyDraft}
          onPublishReply={onPublishReply}
          reply
        />
      ))}
      {!reply && replyFor === comment.id && canPost ? (
        <form
          className="mt-3.5 flex max-w-[440px] flex-col gap-2.5"
          onSubmit={(event) => {
            event.preventDefault();
            onPublishReply(comment.id);
          }}
        >
          <textarea
            value={replyDraft}
            onChange={(event) => onReplyDraft(event.target.value)}
            placeholder="Write a reply"
            required
            className={`${field} min-h-20`}
          />
          <button
            type="submit"
            disabled={pending === comment.id}
            className={`${reactButton} self-start hover:bg-[#0E0E0E] hover:text-[#F4EFE4]`}
          >
            {pending === comment.id ? "Posting" : "Post reply"}
          </button>
        </form>
      ) : null}
    </article>
  );
}

function mapComment(
  comments: PublicComment[],
  id: string,
  change: (comment: PublicComment) => PublicComment
): PublicComment[] {
  return comments.map((comment) => {
    if (comment.id === id) return change(comment);
    return { ...comment, replies: mapComment(comment.replies, id, change) };
  });
}

function countComments(comments: PublicComment[]): number {
  return comments.reduce((sum, comment) => sum + 1 + countComments(comment.replies), 0);
}

function ago(value: string) {
  const then = new Date(value).getTime();
  if (Number.isNaN(then)) return "";
  const minutes = Math.max(0, Math.floor((Date.now() - then) / 60000));
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return hours === 1 ? "1 hour ago" : `${hours} hours ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return days === 1 ? "1 day ago" : `${days} days ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return months === 1 ? "1 month ago" : `${months} months ago`;
  const years = Math.floor(days / 365);
  return years === 1 ? "1 year ago" : `${years} years ago`;
}
