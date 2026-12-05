"use client";

import { useEffect, useState } from "react";
import HtmlField from "./html-field";

type LinkOption = { id: string; name: string };

type ArticleRecord = {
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

type ArticleDraft = {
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

type Editor = { mode: "add" } | { mode: "edit"; id: string };

const emptyDraft: ArticleDraft = {
  link: "",
  link_id: "",
  heading: "",
  sub_heading: "",
  author: "",
  speaker_info: "",
  date: "",
  time_to_read: "",
  image_url: "",
  message: "",
  message_by: "",
  primary_text: "",
  secondary_text: "",
  tags: [],
};

const field =
  "w-full border-[1.5px] border-[#0E0E0E] bg-transparent px-3 py-2.5 text-[14px] outline-none focus:border-[#A6342A]";
const label = "block text-[11px] tracking-[0.16em] text-[#0E0E0E]/50 uppercase";
const button =
  "border-[1.5px] border-[#0E0E0E] px-3 py-2 text-[11px] font-medium tracking-[0.14em] uppercase hover:bg-[#0E0E0E] hover:text-[#F4EFE4] disabled:opacity-50";

export default function ArticlesCrud() {
  const [articles, setArticles] = useState<ArticleRecord[]>([]);
  const [links, setLinks] = useState<LinkOption[]>([]);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [draft, setDraft] = useState<ArticleDraft>(emptyDraft);
  const [tagDraft, setTagDraft] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function load(isCurrent: () => boolean = () => true) {
    const [articlesResponse, linksResponse] = await Promise.all([fetch("/api/articles"), fetch("/api/links")]);
    const articlesPayload = (await articlesResponse.json()) as {
      ok: boolean;
      articles?: ArticleRecord[];
      message?: string;
    };
    const linksPayload = (await linksResponse.json()) as { ok: boolean; links?: LinkOption[]; message?: string };
    if (!isCurrent()) return;
    if (!articlesResponse.ok || !articlesPayload.articles) {
      setError(articlesPayload.message || "Could not load articles.");
      return;
    }
    if (!linksResponse.ok || !linksPayload.links) {
      setError(linksPayload.message || "Could not load links.");
      return;
    }
    setArticles(articlesPayload.articles);
    setLinks(linksPayload.links.map((link) => ({ id: link.id, name: link.name })));
  }

  useEffect(() => {
    let ignore = false;
    load(() => !ignore).catch(() => {
      if (!ignore) setError("Could not reach Khirka.");
    });
    return () => {
      ignore = true;
    };
  }, []);

  function openAdd() {
    setError("");
    setTagDraft("");
    setDraft(emptyDraft);
    setEditor({ mode: "add" });
  }

  function openEdit(article: ArticleRecord) {
    setError("");
    setTagDraft("");
    setDraft({
      link: article.link,
      link_id: article.link_id,
      heading: article.heading,
      sub_heading: article.sub_heading,
      author: article.author,
      speaker_info: article.speaker_info ?? "",
      date: article.date,
      time_to_read: article.time_to_read,
      image_url: article.image_url,
      message: article.message,
      message_by: article.message_by ?? "",
      primary_text: article.primary_text,
      secondary_text: article.secondary_text,
      tags: article.tags,
    });
    setEditor({ mode: "edit", id: article.id });
  }

  function addTag() {
    const next = tagDraft
      .split(",")
      .map((tag) => tag.trim())
      .filter((tag) => tag && !draft.tags.includes(tag));
    if (next.length) setDraft({ ...draft, tags: [...draft.tags, ...next] });
    setTagDraft("");
  }

  function set<K extends keyof ArticleDraft>(key: K, value: ArticleDraft[K]) {
    setDraft({ ...draft, [key]: value });
  }

  const linkOptions = draft.link_id && !links.some((link) => link.id === draft.link_id)
    ? [{ id: draft.link_id, name: draft.link || "Missing link" }, ...links]
    : links;

  async function remove(article: ArticleRecord) {
    setError("");
    setPending(true);
    try {
      const response = await fetch(`/api/articles/${article.id}`, { method: "DELETE" });
      const payload = (await response.json()) as { ok: boolean; message?: string };
      if (!response.ok) {
        setError(payload.message || "Could not delete the article.");
        return;
      }
      if (editor?.mode === "edit" && editor.id === article.id) {
        setEditor(null);
        setDraft(emptyDraft);
      }
      await load();
    } catch {
      setError("Could not reach Khirka.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section>
      <div className="flex items-end justify-between gap-4">
        <h2 className="font-[family-name:var(--font-anton)] text-[clamp(2rem,4vw,2.7rem)] leading-[0.9] font-normal tracking-[0.01em] uppercase">
          Articles
        </h2>
        <button type="button" onClick={openAdd} className={button}>
          Add
        </button>
      </div>

      {editor ? (
        <form
          className="mt-6 grid gap-3 border-[1.5px] border-[#0E0E0E] p-5 sm:grid-cols-2"
          onSubmit={async (event) => {
            event.preventDefault();
            setError("");
            setPending(true);
            const editing = editor.mode === "edit";
            const pendingTags = tagDraft
              .split(",")
              .map((tag) => tag.trim())
              .filter((tag) => tag && !draft.tags.includes(tag));
            try {
              const response = await fetch(editing ? `/api/articles/${editor.id}` : "/api/articles", {
                method: editing ? "PUT" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...draft, tags: [...draft.tags, ...pendingTags] }),
              });
              const payload = (await response.json()) as { ok: boolean; message?: string };
              if (!response.ok) {
                setError(payload.message || (editing ? "Could not update the article." : "Could not add the article."));
                return;
              }
              setEditor(null);
              setDraft(emptyDraft);
              setTagDraft("");
              await load();
            } catch {
              setError("Could not reach Khirka.");
            } finally {
              setPending(false);
            }
          }}
        >
          <p className={`${label} sm:col-span-2`}>{editor.mode === "edit" ? "Edit article" : "Add article"}</p>
          <label className={`${label} sm:col-span-2`}>
            Link
            <select
              value={draft.link_id}
              onChange={(event) => {
                const chosen = linkOptions.find((link) => link.id === event.target.value);
                setDraft({ ...draft, link_id: event.target.value, link: chosen?.name ?? "" });
              }}
              required
              className={`${field} mt-1.5`}
            >
              <option value="">Choose a link</option>
              {linkOptions.map((link) => (
                <option key={link.id} value={link.id}>
                  {link.name}
                </option>
              ))}
            </select>
          </label>
          <label className={`${label} sm:col-span-2`}>
            Heading
            <input value={draft.heading} onChange={(event) => set("heading", event.target.value)} required className={`${field} mt-1.5`} />
          </label>
          <label className={`${label} sm:col-span-2`}>
            Subheading
            <input value={draft.sub_heading} onChange={(event) => set("sub_heading", event.target.value)} className={`${field} mt-1.5`} />
          </label>
          <label className={label}>
            Author
            <input value={draft.author} onChange={(event) => set("author", event.target.value)} className={`${field} mt-1.5`} />
          </label>
          <label className={`${label} sm:col-span-2`}>
            Speaker info
            <textarea
              value={draft.speaker_info}
              onChange={(event) => set("speaker_info", event.target.value)}
              rows={3}
              className={`${field} mt-1.5`}
            />
          </label>
          <label className={label}>
            Date
            <input type="date" value={draft.date} onChange={(event) => set("date", event.target.value)} className={`${field} mt-1.5`} />
          </label>
          <label className={label}>
            Time to read
            <input value={draft.time_to_read} onChange={(event) => set("time_to_read", event.target.value)} className={`${field} mt-1.5`} />
          </label>
          <label className={label}>
            Image URL
            <input value={draft.image_url} onChange={(event) => set("image_url", event.target.value)} className={`${field} mt-1.5`} />
          </label>
          <label className={`${label} sm:col-span-2`}>
            Message by
            <input value={draft.message_by} onChange={(event) => set("message_by", event.target.value)} className={`${field} mt-1.5`} />
          </label>
          <label className={`${label} sm:col-span-2`}>
            Message
            <textarea value={draft.message} onChange={(event) => set("message", event.target.value)} rows={4} className={`${field} mt-1.5`} />
          </label>
          <HtmlField
            key={`${editor.mode === "edit" ? editor.id : "new"}-primary`}
            label="Primary text"
            value={draft.primary_text}
            onChange={(html) => setDraft((current) => ({ ...current, primary_text: html }))}
          />
          <HtmlField
            key={`${editor.mode === "edit" ? editor.id : "new"}-secondary`}
            label="Secondary text"
            value={draft.secondary_text}
            onChange={(html) => setDraft((current) => ({ ...current, secondary_text: html }))}
          />
          <div className="sm:col-span-2">
            <label className={label} htmlFor="article-tag">
              Tags
            </label>
            <div className="mt-1.5 flex gap-2">
              <input
                id="article-tag"
                value={tagDraft}
                onChange={(event) => setTagDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key !== "Enter") return;
                  event.preventDefault();
                  addTag();
                }}
                placeholder="Add a tag"
                className={field}
              />
              <button type="button" className={button} onClick={addTag}>
                Add tag
              </button>
            </div>
            {draft.tags.length ? (
              <ul className="mt-3 flex flex-wrap gap-2">
                {draft.tags.map((tag) => (
                  <li key={tag} className="flex items-center gap-2 border border-[#0E0E0E]/20 px-2.5 py-1 text-[13px]">
                    {tag}
                    <button
                      type="button"
                      className="text-[11px] tracking-[0.12em] uppercase text-[#A6342A]"
                      onClick={() => set("tags", draft.tags.filter((item) => item !== tag))}
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          <div className="flex gap-2.5 sm:col-span-2">
            <button
              type="submit"
              disabled={pending}
              className="bg-[#0E0E0E] px-5 py-3 text-[11.5px] font-medium tracking-[0.16em] text-[#F4EFE4] uppercase disabled:opacity-50"
            >
              {pending ? "Saving" : "Save"}
            </button>
            <button
              type="button"
              disabled={pending}
              className={button}
              onClick={() => {
                setEditor(null);
                setDraft(emptyDraft);
                setTagDraft("");
                setError("");
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      {error ? <p className="mt-3 text-[13px] text-[#A6342A]">{error}</p> : null}

      <div className="mt-8 overflow-x-auto">
        <table className="w-full border-collapse text-left text-[14px]">
          <thead>
            <tr className="border-b-[1.5px] border-[#0E0E0E] text-[11px] tracking-[0.16em] text-[#0E0E0E]/50 uppercase">
              <th className="py-3 pr-4 font-medium">Heading</th>
              <th className="py-3 pr-4 font-medium">Link</th>
              <th className="py-3 pr-4 font-medium">Author</th>
              <th className="py-3 pr-4 font-medium">Speaker info</th>
              <th className="py-3 pr-4 font-medium">Message by</th>
              <th className="py-3 pr-4 font-medium">Date</th>
              <th className="py-3 pr-4 font-medium">Time to read</th>
              <th className="py-3 pr-4 font-medium">Tags</th>
              <th className="py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {articles.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-6 text-[#0E0E0E]/60">
                  No articles yet.
                </td>
              </tr>
            ) : (
              articles.map((article) => (
                <tr key={article.id} className="border-b border-[#0E0E0E]/15">
                  <td className="py-4 pr-4">{article.heading}</td>
                  <td className="py-4 pr-4">{article.link || "—"}</td>
                  <td className="py-4 pr-4">{article.author || "—"}</td>
                  <td className="py-4 pr-4">{article.speaker_info || "—"}</td>
                  <td className="py-4 pr-4">{article.message_by || "—"}</td>
                  <td className="py-4 pr-4 whitespace-nowrap">{article.date || "—"}</td>
                  <td className="py-4 pr-4 whitespace-nowrap">{article.time_to_read || "—"}</td>
                  <td className="py-4 pr-4">{article.tags.length ? article.tags.join(", ") : "—"}</td>
                  <td className="py-4">
                    <div className="flex gap-2">
                      <button type="button" disabled={pending} className={button} onClick={() => openEdit(article)}>
                        Edit
                      </button>
                      <button type="button" disabled={pending} className={button} onClick={() => remove(article)}>
                        Delete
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
