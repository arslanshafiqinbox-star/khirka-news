"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type SignedInUser = {
  name: string;
  email: string;
  role: string;
  subscription_details: {
    status: string;
    plan: string | null;
    renews_at?: string | null;
  };
  article_saved: string[];
  comments: { id: string }[];
};

const label =
  "block text-[11.5px] tracking-[0.2em] text-[#0E0E0E]/50 uppercase";
const field =
  "mt-1.5 block w-full border-[1.5px] border-[#0E0E0E] bg-transparent px-3 py-2.5 text-[14px] tracking-normal text-[#0E0E0E] normal-case outline-none focus:border-[#A6342A]";
const heading =
  "font-[family-name:var(--font-anton)] text-[clamp(1.7rem,3vw,2.15rem)] leading-[0.95] font-normal tracking-[0.01em] uppercase";

export default function SubscribeForms({ cancelled }: { cancelled: boolean }) {
  const router = useRouter();
  const [createError, setCreateError] = useState("");
  const [signInError, setSignInError] = useState("");
  const [creating, setCreating] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [user, setUser] = useState<SignedInUser | null>(null);

  async function startCheckout(body: Record<string, string>) {
    const response = await fetch("/api/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const payload = (await response.json()) as {
      ok: boolean;
      url?: string;
      message?: string;
      alreadyActive?: boolean;
      user?: SignedInUser;
    };
    if (!response.ok) throw new Error(payload.message || "Could not start the subscription.");
    if (payload.url) {
      window.location.assign(payload.url);
      return;
    }
    if (payload.user) setUser(payload.user);
  }

  return (
    <div className="mx-auto grid max-w-[980px] grid-cols-1 gap-14 lg:grid-cols-2 lg:gap-20">
      <section>
        <h1 className={heading}>Create your account</h1>
        <form
          className="mt-6"
          onSubmit={async (event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            setCreateError("");
            setCreating(true);
            try {
              await startCheckout({
                first_name: String(form.get("first_name") ?? ""),
                last_name: String(form.get("last_name") ?? ""),
                email: String(form.get("email") ?? ""),
                password: String(form.get("password") ?? ""),
              });
            } catch (error) {
              setCreateError(error instanceof Error ? error.message : "Could not create the account.");
            } finally {
              setCreating(false);
            }
          }}
        >
          <div className="grid grid-cols-2 gap-4">
            <label className={label}>
              First name
              <input name="first_name" autoComplete="given-name" required className={field} />
            </label>
            <label className={label}>
              Last name
              <input name="last_name" autoComplete="family-name" required className={field} />
            </label>
          </div>
          <label className={`${label} mt-4`}>
            Email
            <input name="email" type="email" autoComplete="email" required className={field} />
          </label>
          <label className={`${label} mt-4`}>
            Password
            <input
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              className={field}
            />
          </label>
          <button
            type="submit"
            disabled={creating}
            className="mt-5 w-full bg-[#0E0E0E] px-6 py-3.5 text-[11.5px] font-medium tracking-[0.18em] text-[#F4EFE4] uppercase transition-colors hover:bg-[#A6342A] disabled:hover:bg-[#0E0E0E]"
          >
            {creating ? "Opening checkout" : "Subscribe & pay £5/month"}
          </button>
        </form>
        <p className="mt-3.5 text-[12.5px] leading-relaxed text-[#0E0E0E]/50">
          {cancelled
            ? "Payment was cancelled. Your account is saved, so you can subscribe again with the same email and password."
            : "The £5 monthly bill opens on Stripe’s test checkout. Use card 4242 4242 4242 4242, any future expiry, and any security code."}
        </p>
        {createError ? (
          <p className="mt-2 text-[12.5px] leading-relaxed text-[#A6342A]">{createError}</p>
        ) : null}
      </section>

      <section>
        <h2 className={heading}>Already a subscriber? Sign in</h2>
        <form
          className="mt-6"
          onSubmit={async (event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            setSignInError("");
            setSigningIn(true);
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
                setSignInError(payload.message || "Could not sign in.");
                return;
              }
              if (payload.user.subscription_details.status !== "active") {
                await startCheckout({
                  first_name: payload.user.name.split(" ")[0] ?? "Reader",
                  last_name: payload.user.name.split(" ").slice(1).join(" ") || "Khirka",
                  email: String(form.get("email") ?? ""),
                  password: String(form.get("password") ?? ""),
                });
                return;
              }
              router.push("/account");
              router.refresh();
            } catch (error) {
              setSignInError(error instanceof Error ? error.message : "Could not sign in.");
            } finally {
              setSigningIn(false);
            }
          }}
        >
          <label className={label}>
            Email
            <input name="email" type="email" autoComplete="email" required className={field} />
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
            disabled={signingIn}
            className="mt-5 w-full border-[1.5px] border-[#0E0E0E] bg-transparent px-6 py-3.5 text-[11.5px] font-medium tracking-[0.18em] uppercase transition-colors hover:bg-[#0E0E0E] hover:text-[#F4EFE4]"
          >
            {signingIn ? "Signing in" : "Sign in"}
          </button>
        </form>
        {user ? (
          <p className="mt-3.5 text-[12.5px] leading-relaxed text-[#0E0E0E]/70">
            Signed in as {user.name}. {user.subscription_details.plan ?? "Digital"} is{" "}
            {user.subscription_details.status}.
          </p>
        ) : (
          <p className="mt-3.5 text-[12.5px] leading-relaxed text-[#0E0E0E]/50">
            Sign in with the email and password on your Khirka account.
          </p>
        )}
        {signInError ? (
          <p className="mt-2 text-[12.5px] leading-relaxed text-[#A6342A]">{signInError}</p>
        ) : null}
      </section>
    </div>
  );
}
