"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

type SignedInUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  subscription_details: {
    status: string;
    plan: string | null;
    amount: number | null;
    currency: string;
  };
  article_saved: string[];
  comments: { id: string; article_id: string; body: string }[];
};

export default function SignInForm() {
  const router = useRouter();
  const [user, setUser] = useState<SignedInUser | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  return (
    <form
      className="mx-auto mt-16 w-full max-w-[340px] sm:mt-20"
      onSubmit={async (event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        setError("");
        setPending(true);
        try {
          const response = await fetch("/api/auth", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email: form.get("email"),
              password: form.get("password"),
            }),
          });
          const payload = (await response.json()) as {
            ok: boolean;
            message?: string;
            user?: SignedInUser;
          };
          if (!response.ok || !payload.user) {
            setError(payload.message || "Could not sign in.");
            return;
          }
          setUser(payload.user);
          router.push("/account");
          router.refresh();
        } catch {
          setError("Could not reach Khirka.");
        } finally {
          setPending(false);
        }
      }}
    >
      <label className="mb-1.5 block text-[11.5px] tracking-[0.2em] text-[#0E0E0E]/50 uppercase">
        Email
        <input
          type="email"
          name="email"
          autoComplete="email"
          required
          className="mt-1.5 block w-full border-[1.5px] border-[#0E0E0E] bg-transparent px-3 py-2.5 text-[14px] tracking-normal text-[#0E0E0E] normal-case outline-none focus:border-[#A6342A]"
        />
      </label>
      <label className="mt-3.5 mb-1.5 block text-[11.5px] tracking-[0.2em] text-[#0E0E0E]/50 uppercase">
        Password
        <input
          type="password"
          name="password"
          autoComplete="current-password"
          required
          className="mt-1.5 block w-full border-[1.5px] border-[#0E0E0E] bg-transparent px-3 py-2.5 text-[14px] tracking-normal text-[#0E0E0E] normal-case outline-none focus:border-[#A6342A]"
        />
      </label>
      <button
        type="submit"
        disabled={pending || Boolean(user)}
        className="mt-4 w-full bg-[#0E0E0E] px-6 py-3.5 text-[11.5px] font-medium tracking-[0.18em] text-[#F4EFE4] uppercase transition-colors hover:bg-[#A6342A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0E0E0E] disabled:hover:bg-[#0E0E0E]"
      >
        {user ? "Signed in" : pending ? "Signing in" : "Sign in"}
      </button>
      {error ? (
        <p className="mt-3.5 text-[12.5px] leading-relaxed text-[#A6342A]">{error}</p>
      ) : null}
      {user ? (
        <div className="mt-3.5 space-y-1.5 text-[12.5px] leading-relaxed text-[#0E0E0E]/70">
          <p>
            Signed in as {user.name} ({user.role}).
          </p>
          <p>
            {user.subscription_details.status === "none"
              ? "No subscription."
              : `${user.subscription_details.plan ?? "Subscription"} · ${user.subscription_details.status}`}
          </p>
          <p>
            {user.article_saved.length
              ? `${user.article_saved.length} saved article${user.article_saved.length === 1 ? "" : "s"}.`
              : "No saved articles."}
          </p>
          <p>
            {user.comments.length
              ? `${user.comments.length} comment${user.comments.length === 1 ? "" : "s"}.`
              : "No comments."}
          </p>
        </div>
      ) : (
        <p className="mt-3.5 text-[12.5px] leading-relaxed text-[#0E0E0E]/50">
          Sign in with the email and password on your Khirka account.
        </p>
      )}
      <p className="mt-3.5 text-[12.5px] leading-relaxed text-[#0E0E0E]/50">
        New to Khirka?{" "}
        <Link href="/support" className="underline">
          Subscribe to create an account
        </Link>
        .
      </p>
    </form>
  );
}
