"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function UsernameForm({ username }: { username: string | null }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  if (username) {
    return (
      <p className="mt-4 text-[15px] text-[#0E0E0E]/70">
        Commenting as <strong className="font-semibold text-[#0E0E0E]">@{username}</strong>
      </p>
    );
  }

  return (
    <form
      className="mt-4"
      onSubmit={async (event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        setError("");
        setPending(true);
        try {
          const response = await fetch("/api/account/username", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username: form.get("username") }),
          });
          const payload = (await response.json()) as { ok: boolean; message?: string };
          if (!response.ok) {
            setError(payload.message || "Could not save that username.");
            return;
          }
          router.refresh();
        } catch {
          setError("Could not reach Khirka.");
        } finally {
          setPending(false);
        }
      }}
    >
      <p className="max-w-[46ch] text-[15px] leading-relaxed text-[#0E0E0E]/65">
        Choose a unique username. You will need one to comment or reply on articles. This cannot be
        changed later, so choose carefully.
      </p>
      <div className="mt-4 flex max-w-[420px] gap-2.5">
        <input
          name="username"
          placeholder="Choose a username"
          autoComplete="username"
          required
          className="min-w-0 flex-1 border-[1.5px] border-[#0E0E0E]/35 bg-transparent px-3 py-2.5 text-[14px] outline-none focus:border-[#0E0E0E]"
        />
        <button
          type="submit"
          disabled={pending}
          className="bg-[#0E0E0E] px-4 py-2.5 text-[11.5px] font-medium tracking-[0.16em] text-[#F4EFE4] uppercase hover:bg-[#A6342A] disabled:hover:bg-[#0E0E0E]"
        >
          {pending ? "Saving" : "Save username"}
        </button>
      </div>
      {error ? <p className="mt-2 text-[13px] text-[#A6342A]">{error}</p> : null}
    </form>
  );
}
