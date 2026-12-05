"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type AdminComment = {
  id: string;
  article_title: string;
  article_href: string;
  author: string;
  body: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
};

const button =
  "border-[1.5px] border-[#0E0E0E] px-3 py-2 text-[11px] font-medium tracking-[0.14em] uppercase hover:bg-[#0E0E0E] hover:text-[#F4EFE4] disabled:opacity-50";
const selected = "bg-[#0E0E0E] text-[#F4EFE4]";

const when = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/London",
});

const label = { pending: "Pending", approved: "Approved", rejected: "Not approved" } as const;

export default function CommentsTable() {
  const [comments, setComments] = useState<AdminComment[]>([]);
  const [error, setError] = useState("");
  const [pending, setPending] = useState("");

  useEffect(() => {
    let ignore = false;
    fetch("/api/comments")
      .then((response) => response.json())
      .then((payload: { ok?: boolean; comments?: AdminComment[]; message?: string }) => {
        if (ignore) return;
        if (!payload.ok || !payload.comments) {
          setError(payload.message || "Could not load comments.");
          return;
        }
        setComments(payload.comments);
      })
      .catch(() => {
        if (!ignore) setError("Could not reach Khirka.");
      });
    return () => {
      ignore = true;
    };
  }, []);

  async function setStatus(comment: AdminComment, status: "approved" | "rejected") {
    if (comment.status === status) return;
    setError("");
    setPending(comment.id);
    try {
      const response = await fetch(`/api/comments/${comment.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const payload = (await response.json()) as { ok?: boolean; comment?: { status: AdminComment["status"] }; message?: string };
      if (!response.ok || !payload.comment) {
        setError(payload.message || "Could not update the comment.");
        return;
      }
      setComments((current) =>
        current.map((item) => (item.id === comment.id ? { ...item, status: payload.comment!.status } : item))
      );
    } catch {
      setError("Could not reach Khirka.");
    } finally {
      setPending("");
    }
  }

  return (
    <section>
      <h2 className="font-[family-name:var(--font-anton)] text-[clamp(2rem,4vw,2.7rem)] leading-[0.9] font-normal tracking-[0.01em] uppercase">
        Comments
      </h2>
      <p className="mt-3 text-[14px] text-[#0E0E0E]/65">Approve a comment to show it on the article. Disapprove to hide it.</p>
      {error ? <p className="mt-3 text-[13px] text-[#A6342A]">{error}</p> : null}
      <div className="mt-8 overflow-x-auto">
        <table className="w-full min-w-[860px] border-collapse text-left text-[14px]">
          <thead>
            <tr className="border-b-[1.5px] border-[#0E0E0E] text-[11px] tracking-[0.16em] text-[#0E0E0E]/50 uppercase">
              <th className="py-3 pr-4 font-medium">Date</th>
              <th className="py-3 pr-4 font-medium">Author</th>
              <th className="py-3 pr-4 font-medium">Article</th>
              <th className="py-3 pr-4 font-medium">Comment</th>
              <th className="py-3 pr-4 font-medium">Status</th>
              <th className="py-3 font-medium">Moderation</th>
            </tr>
          </thead>
          <tbody>
            {comments.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-6 text-[#0E0E0E]/60">
                  No comments yet.
                </td>
              </tr>
            ) : (
              comments.map((comment) => (
                <tr key={comment.id} className="border-b border-[#0E0E0E]/15 align-top">
                  <td className="py-4 pr-4 whitespace-nowrap">{when.format(new Date(comment.created_at))}</td>
                  <td className="py-4 pr-4">{comment.author}</td>
                  <td className="py-4 pr-4">
                    {comment.article_href ? (
                      <Link href={comment.article_href} className="underline hover:text-[#A6342A]">
                        {comment.article_title}
                      </Link>
                    ) : (
                      comment.article_title
                    )}
                  </td>
                  <td className="max-w-[320px] py-4 pr-4">{comment.body}</td>
                  <td className="py-4 pr-4 whitespace-nowrap">{label[comment.status]}</td>
                  <td className="py-4">
                    <div className="flex flex-col gap-2">
                      <button
                        type="button"
                        disabled={pending === comment.id}
                        onClick={() => setStatus(comment, "approved")}
                        className={`${button} ${comment.status === "approved" ? selected : ""}`}
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        disabled={pending === comment.id}
                        onClick={() => setStatus(comment, "rejected")}
                        className={`${button} ${comment.status === "rejected" ? selected : ""}`}
                      >
                        Disapprove
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
