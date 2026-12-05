"use client";

import { useEffect, useState } from "react";

const SUPER_ADMIN_EMAIL = "mk0906145@gmail.com";

type UserRecord = {
  id: string;
  name: string;
  first_name: string;
  last_name: string;
  email: string;
  role: "reader" | "admin" | "superadmin";
  username: string | null;
  subscription_details: { status: "none" | "active" | "cancelled" };
  article_saved: string[];
};

type ArticleOption = {
  id: string;
  heading: string;
};

type UserDraft = {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  role: "reader" | "admin";
  article_saved: string[];
};

type Editor = { mode: "add" } | { mode: "edit"; id: string; locked: boolean };

const emptyDraft: UserDraft = {
  first_name: "",
  last_name: "",
  email: "",
  password: "",
  role: "reader",
  article_saved: [],
};

const field =
  "w-full border-[1.5px] border-[#0E0E0E] bg-transparent px-3 py-2.5 text-[14px] outline-none focus:border-[#A6342A] disabled:opacity-60";
const label = "block text-[11px] tracking-[0.16em] text-[#0E0E0E]/50 uppercase";
const button =
  "border-[1.5px] border-[#0E0E0E] px-3 py-2 text-[11px] font-medium tracking-[0.14em] uppercase hover:bg-[#0E0E0E] hover:text-[#F4EFE4] disabled:opacity-50";

const ROLE_LABEL = { reader: "Reader", admin: "Admin", superadmin: "Super admin" } as const;

export default function UsersCrud() {
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [articles, setArticles] = useState<ArticleOption[]>([]);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [draft, setDraft] = useState<UserDraft>(emptyDraft);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function load() {
    const response = await fetch("/api/users");
    const payload = (await response.json()) as { ok: boolean; users?: UserRecord[]; message?: string };
    if (!response.ok || !payload.users) {
      setError(payload.message || "Could not load users.");
      return;
    }
    setUsers(payload.users);
  }

  useEffect(() => {
    let ignore = false;
    Promise.all([fetch("/api/users").then((response) => response.json()), fetch("/api/articles").then((response) => response.json())])
      .then(([usersPayload, articlesPayload]: [{ ok: boolean; users?: UserRecord[]; message?: string }, { ok: boolean; articles?: ArticleOption[] }]) => {
        if (ignore) return;
        if (!usersPayload.ok || !usersPayload.users) {
          setError(usersPayload.message || "Could not load users.");
          return;
        }
        setUsers(usersPayload.users);
        if (articlesPayload.ok && articlesPayload.articles) setArticles(articlesPayload.articles);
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

  function openEdit(user: UserRecord) {
    setError("");
    setDraft({
      first_name: user.first_name,
      last_name: user.last_name,
      email: user.email,
      password: "",
      role: user.role === "admin" ? "admin" : "reader",
      article_saved: user.article_saved ?? [],
    });
    setEditor({ mode: "edit", id: user.id, locked: user.email === SUPER_ADMIN_EMAIL });
  }

  async function remove(user: UserRecord) {
    setError("");
    setPending(true);
    try {
      const response = await fetch(`/api/users/${user.id}`, { method: "DELETE" });
      const payload = (await response.json()) as { ok: boolean; message?: string };
      if (!response.ok) {
        setError(payload.message || "Could not delete the user.");
        return;
      }
      if (editor?.mode === "edit" && editor.id === user.id) {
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
          Users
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
            const body: {
              first_name: string;
              last_name: string;
              email: string;
              role?: string;
              password?: string;
              article_saved: string[];
            } = {
              first_name: draft.first_name,
              last_name: draft.last_name,
              email: draft.email,
              article_saved: draft.article_saved,
            };
            if (!editing || !editor.locked) body.role = draft.role;
            if (!editing || draft.password) body.password = draft.password;
            try {
              const response = await fetch(editing ? `/api/users/${editor.id}` : "/api/users", {
                method: editing ? "PUT" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
              });
              const payload = (await response.json()) as { ok: boolean; message?: string };
              if (!response.ok) {
                setError(payload.message || (editing ? "Could not update the user." : "Could not add the user."));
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
          <p className={`${label} sm:col-span-2`}>{editor.mode === "edit" ? "Edit user" : "Add user"}</p>
          <label className={label}>
            First name
            <input
              value={draft.first_name}
              onChange={(event) => setDraft({ ...draft, first_name: event.target.value })}
              required
              className={`${field} mt-1.5`}
            />
          </label>
          <label className={label}>
            Last name
            <input
              value={draft.last_name}
              onChange={(event) => setDraft({ ...draft, last_name: event.target.value })}
              className={`${field} mt-1.5`}
            />
          </label>
          <label className={label}>
            Email
            <input
              type="email"
              value={draft.email}
              onChange={(event) => setDraft({ ...draft, email: event.target.value })}
              required
              disabled={editor.mode === "edit" && editor.locked}
              className={`${field} mt-1.5`}
            />
          </label>
          <label className={label}>
            Role
            {editor.mode === "edit" && editor.locked ? (
              <input value="Super admin" disabled className={`${field} mt-1.5`} />
            ) : (
              <select
                value={draft.role}
                onChange={(event) => setDraft({ ...draft, role: event.target.value === "admin" ? "admin" : "reader" })}
                className={`${field} mt-1.5`}
              >
                <option value="reader">Reader</option>
                <option value="admin">Admin</option>
              </select>
            )}
          </label>
          <fieldset className="sm:col-span-2">
            <legend className={label}>Saved articles</legend>
            <p className="mt-1 text-[12px] font-normal tracking-normal text-[#0E0E0E]/50 normal-case">
              Select as many as you want.
            </p>
            <div className="mt-2 max-h-52 space-y-2 overflow-y-auto border-[1.5px] border-[#0E0E0E] p-3">
              {articles.length === 0 && draft.article_saved.length === 0 ? (
                <p className="text-[14px] text-[#0E0E0E]/60">No articles yet.</p>
              ) : (
                <>
                  {articles.map((article) => (
                    <label key={article.id} className="flex items-start gap-2 text-[14px] tracking-normal normal-case">
                      <input
                        type="checkbox"
                        checked={draft.article_saved.includes(article.id)}
                        onChange={() =>
                          setDraft({
                            ...draft,
                            article_saved: draft.article_saved.includes(article.id)
                              ? draft.article_saved.filter((id) => id !== article.id)
                              : [...draft.article_saved, article.id],
                          })
                        }
                        className="mt-1"
                      />
                      <span>{article.heading}</span>
                    </label>
                  ))}
                  {draft.article_saved
                    .filter((id) => !articles.some((article) => article.id === id))
                    .map((id) => (
                      <label key={id} className="flex items-start gap-2 text-[14px] tracking-normal normal-case">
                        <input
                          type="checkbox"
                          checked
                          onChange={() =>
                            setDraft({
                              ...draft,
                              article_saved: draft.article_saved.filter((saved) => saved !== id),
                            })
                          }
                          className="mt-1"
                        />
                        <span>Saved article</span>
                      </label>
                    ))}
                </>
              )}
            </div>
          </fieldset>
          <label className={`${label} sm:col-span-2`}>
            Password
            <input
              type="password"
              value={draft.password}
              onChange={(event) => setDraft({ ...draft, password: event.target.value })}
              required={editor.mode === "add"}
              minLength={editor.mode === "add" || draft.password ? 8 : undefined}
              autoComplete="new-password"
              placeholder={editor.mode === "edit" ? "Leave blank to keep the current password" : ""}
              className={`${field} mt-1.5`}
            />
          </label>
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
              <th className="py-3 pr-4 font-medium">Name</th>
              <th className="py-3 pr-4 font-medium">Email</th>
              <th className="py-3 pr-4 font-medium">Username</th>
              <th className="py-3 pr-4 font-medium">Role</th>
              <th className="py-3 pr-4 font-medium">Subscription</th>
              <th className="py-3 pr-4 font-medium">Saved</th>
              <th className="py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-6 text-[#0E0E0E]/60">
                  No users yet.
                </td>
              </tr>
            ) : (
              users.map((user) => {
                const locked = user.email === SUPER_ADMIN_EMAIL;
                return (
                  <tr key={user.id} className="border-b border-[#0E0E0E]/15">
                    <td className="py-4 pr-4">{user.name}</td>
                    <td className="py-4 pr-4">{user.email}</td>
                    <td className="py-4 pr-4">{user.username || "—"}</td>
                    <td className="py-4 pr-4">{ROLE_LABEL[user.role]}</td>
                    <td className="py-4 pr-4 capitalize">{user.subscription_details.status}</td>
                    <td className="py-4 pr-4 tabular-nums">{user.article_saved?.length ?? 0}</td>
                    <td className="py-4">
                      <div className="flex gap-2">
                        <button type="button" disabled={pending} className={button} onClick={() => openEdit(user)}>
                          Edit
                        </button>
                        {locked ? null : (
                          <button type="button" disabled={pending} className={button} onClick={() => remove(user)}>
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
