"use client";

import { useEffect, useState } from "react";

type LinkRecord = {
  id: string;
  name: string;
  heading: string;
  sub_heading: string;
  ranking: number;
};

type LinkDraft = {
  name: string;
  heading: string;
  sub_heading: string;
  ranking: string;
};

type Editor =
  | { mode: "add" }
  | { mode: "edit"; id: string };

const emptyDraft: LinkDraft = { name: "", heading: "", sub_heading: "", ranking: "" };

const field =
  "w-full border-[1.5px] border-[#0E0E0E] bg-transparent px-3 py-2.5 text-[14px] outline-none focus:border-[#A6342A]";
const label = "block text-[11px] tracking-[0.16em] text-[#0E0E0E]/50 uppercase";
const button =
  "border-[1.5px] border-[#0E0E0E] px-3 py-2 text-[11px] font-medium tracking-[0.14em] uppercase hover:bg-[#0E0E0E] hover:text-[#F4EFE4] disabled:opacity-50";

export default function LinksCrud() {
  const [links, setLinks] = useState<LinkRecord[]>([]);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [draft, setDraft] = useState<LinkDraft>(emptyDraft);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function load() {
    const response = await fetch("/api/links");
    const payload = (await response.json()) as { ok: boolean; links?: LinkRecord[]; message?: string };
    if (!response.ok || !payload.links) {
      setError(payload.message || "Could not load links.");
      return;
    }
    setLinks(payload.links);
  }

  useEffect(() => {
    let ignore = false;
    fetch("/api/links")
      .then((response) => response.json())
      .then((payload: { ok: boolean; links?: LinkRecord[]; message?: string }) => {
        if (ignore) return;
        if (!payload.ok || !payload.links) {
          setError(payload.message || "Could not load links.");
          return;
        }
        setLinks(payload.links);
      })
      .catch(() => {
        if (!ignore) setError("Could not reach Khirka.");
      });
    return () => {
      ignore = true;
    };
  }, []);

  function openAdd() {
    setError("");
    setDraft(emptyDraft);
    setEditor({ mode: "add" });
  }

  function openEdit(link: LinkRecord) {
    setError("");
    setDraft({
      name: link.name,
      heading: link.heading,
      sub_heading: link.sub_heading,
      ranking: String(link.ranking),
    });
    setEditor({ mode: "edit", id: link.id });
  }

  async function remove(link: LinkRecord) {
    setError("");
    setPending(true);
    try {
      const response = await fetch(`/api/links/${link.id}`, { method: "DELETE" });
      const payload = (await response.json()) as { ok: boolean; message?: string };
      if (!response.ok) {
        setError(payload.message || "Could not delete the link.");
        return;
      }
      if (editor?.mode === "edit" && editor.id === link.id) {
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
          Links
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
            try {
              const response = await fetch(editing ? `/api/links/${editor.id}` : "/api/links", {
                method: editing ? "PUT" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...draft, ranking: Number(draft.ranking) }),
              });
              const payload = (await response.json()) as { ok: boolean; message?: string };
              if (!response.ok) {
                setError(payload.message || (editing ? "Could not update the link." : "Could not add the link."));
                return;
              }
              setEditor(null);
              setDraft(emptyDraft);
              await load();
            } catch {
              setError("Could not reach Khirka.");
            } finally {
              setPending(false);
            }
          }}
        >
          <p className={`${label} sm:col-span-2`}>{editor.mode === "edit" ? "Edit link" : "Add link"}</p>
          <LinkFields draft={draft} onChange={setDraft} />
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
              <th className="py-3 pr-4 font-medium">Ranking</th>
              <th className="py-3 pr-4 font-medium">Name</th>
              <th className="py-3 pr-4 font-medium">Heading</th>
              <th className="py-3 pr-4 font-medium">Subheading</th>
              <th className="py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {links.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-6 text-[#0E0E0E]/60">
                  No links yet.
                </td>
              </tr>
            ) : (
              links.map((link) => (
                <tr key={link.id} className="border-b border-[#0E0E0E]/15">
                  <td className="py-4 pr-4 tabular-nums">{link.ranking}</td>
                  <td className="py-4 pr-4">{link.name}</td>
                  <td className="py-4 pr-4">{link.heading}</td>
                  <td className="py-4 pr-4">{link.sub_heading || "—"}</td>
                  <td className="py-4">
                    <div className="flex gap-2">
                      <button type="button" disabled={pending} className={button} onClick={() => openEdit(link)}>
                        Edit
                      </button>
                      <button type="button" disabled={pending} className={button} onClick={() => remove(link)}>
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

function LinkFields({
  draft,
  onChange,
}: {
  draft: LinkDraft;
  onChange: (draft: LinkDraft) => void;
}) {
  function set(key: keyof LinkDraft, value: string) {
    onChange({ ...draft, [key]: value });
  }

  return (
    <>
      <label className={label}>
        Name
        <input value={draft.name} onChange={(event) => set("name", event.target.value)} required className={`${field} mt-1.5`} />
      </label>
      <label className={label}>
        Ranking
        <input
          value={draft.ranking}
          onChange={(event) => set("ranking", event.target.value)}
          type="number"
          step={1}
          required
          className={`${field} mt-1.5`}
        />
      </label>
      <label className={`${label} sm:col-span-2`}>
        Heading
        <input value={draft.heading} onChange={(event) => set("heading", event.target.value)} required className={`${field} mt-1.5`} />
      </label>
      <label className={`${label} sm:col-span-2`}>
        Subheading
        <input
          value={draft.sub_heading}
          onChange={(event) => set("sub_heading", event.target.value)}
          className={`${field} mt-1.5`}
        />
      </label>
    </>
  );
}
