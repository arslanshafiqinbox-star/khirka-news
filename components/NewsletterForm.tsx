"use client";

import { useState, type FormEvent } from "react";

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const payload = (await response.json()) as { ok?: boolean; message?: string };
      if (!response.ok || !payload.ok) {
        setError(payload.message || "Could not save that email.");
        return;
      }
      setJoined(true);
    } catch {
      setError("Could not reach Khirka.");
    } finally {
      setPending(false);
    }
  }

  if (joined) {
    return (
      <p className="text-[12px] tracking-[0.12em] text-[#f0ece2] uppercase">
        You're on the list.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex w-full flex-col gap-2 sm:w-[min(320px,34vw)]">
      <div className="flex items-stretch gap-2">
        <label htmlFor="newsletter-email" className="sr-only">
          Your email
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="YOUR EMAIL"
          className="h-10 min-w-0 flex-1 border border-[#6d6d6d] bg-transparent px-3 text-[13px] tracking-normal text-[#f0ece2] uppercase outline-none placeholder:text-[#f0ece2]/70"
        />
        <button
          type="submit"
          disabled={pending}
          className="h-10 shrink-0 bg-[#a33b32] px-4 font-[family-name:var(--font-anton)] text-[14px] leading-none font-normal tracking-normal text-[#f0ece2] uppercase transition-colors hover:brightness-110 disabled:opacity-60"
        >
          {pending ? "…" : "Join"}
        </button>
      </div>
      {error ? <p className="text-[12px] text-[#E0574A]">{error}</p> : null}
    </form>
  );
}
