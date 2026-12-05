"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const label = "block text-[11.5px] tracking-[0.2em] text-[#0E0E0E]/50 uppercase";
const field =
  "mt-1.5 block w-full border-[1.5px] border-[#0E0E0E] bg-transparent px-3 py-2.5 text-[14px] tracking-normal text-[#0E0E0E] normal-case outline-none focus:border-[#A6342A]";

export default function AdminLogin({ blockedEmail }: { blockedEmail?: string | null }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  return (
    <form
      className="mx-auto mt-10 w-full max-w-[340px]"
      onSubmit={async (event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        setError("");
        setPending(true);
        try {
          const response = await fetch("/api/admin/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email: form.get("email"),
              password: form.get("password"),
            }),
          });
          const payload = (await response.json()) as { ok: boolean; message?: string };
          if (!response.ok) {
            setError(payload.message || "Could not sign in.");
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
      <label className={label}>
        Email
        <input name="email" type="email" autoComplete="username" required className={field} />
      </label>
      <label className={`${label} mt-4`}>
        Password
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={field}
        />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="mt-5 w-full bg-[#0E0E0E] px-6 py-3.5 text-[11.5px] font-medium tracking-[0.18em] text-[#F4EFE4] uppercase transition-colors hover:bg-[#A6342A] disabled:hover:bg-[#0E0E0E]"
      >
        {pending ? "Checking" : "Enter"}
      </button>
      {blockedEmail ? (
        <p className="mt-3.5 text-[12.5px] leading-relaxed text-[#0E0E0E]/60">
          {blockedEmail} is signed in, but this door only opens for the super admin.
        </p>
      ) : (
        <p className="mt-3.5 text-[12.5px] leading-relaxed text-[#0E0E0E]/50">
          Readers and subscribers stay on the journal sign-in.
        </p>
      )}
      {error ? <p className="mt-2 text-[12.5px] leading-relaxed text-[#A6342A]">{error}</p> : null}
    </form>
  );
}
