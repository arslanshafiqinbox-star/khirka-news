"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

const PRESETS = [5, 15, 50] as const;

const amountButton =
  "flex-1 border border-[#0E0E0E]/25 px-2 py-3 text-center text-[14px] font-semibold text-[#0E0E0E]/60";
const selected = "border-[#A6342A] bg-[#A6342A]/10 text-[#A6342A]";
const field =
  "mt-1.5 w-full border border-[#0E0E0E]/25 bg-transparent px-3 py-2 text-[14px] text-[#0E0E0E] outline-none focus:border-[#0E0E0E] disabled:opacity-40";

export default function DonationBox({ donated, signedIn }: { donated: boolean; signedIn: boolean }) {
  const [choice, setChoice] = useState<number | "other">(15);
  const [custom, setCustom] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [ask, setAsk] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [withheld, setWithheld] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (ask && !dialog.open) dialog.showModal();
    if (!ask && dialog.open) dialog.close();
  }, [ask]);

  function chosenAmount() {
    const amount = choice === "other" ? Number(custom) : choice;
    if (!Number.isInteger(amount) || amount < 1 || amount > 10000) return null;
    return amount;
  }

  async function checkout(donor?: { name: string; email: string; anonymous: boolean }) {
    const amount = chosenAmount();
    if (amount == null) {
      setError("Enter a whole amount of at least £1.");
      return;
    }
    setError("");
    setPending(true);
    try {
      const response = await fetch("/api/donate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount, ...donor }),
      });
      const payload = (await response.json()) as { ok?: boolean; url?: string; message?: string };
      if (!response.ok || !payload.url) {
        setError(payload.message || "Could not start the donation.");
        return;
      }
      window.location.assign(payload.url);
    } catch {
      setError("Could not reach Khirka.");
    } finally {
      setPending(false);
    }
  }

  function donate() {
    if (chosenAmount() == null) {
      setError("Enter a whole amount of at least £1.");
      return;
    }
    setError("");
    if (signedIn) {
      void checkout();
      return;
    }
    setAsk(true);
  }

  function continueAsGuest(event: FormEvent) {
    event.preventDefault();
    if (withheld) {
      void checkout({ name: "", email: "", anonymous: true });
      return;
    }
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    if (!trimmedName) {
      setError("Name is required.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("A valid email is required.");
      return;
    }
    void checkout({ name: trimmedName, email: trimmedEmail, anonymous: false });
  }

  return (
    <div className="border-[1.5px] border-[#0E0E0E] bg-[#F4EFE4] px-7 py-8 shadow-[10px_10px_0_#E3DAC7] sm:px-8">
      <h2 className="font-[family-name:var(--font-anton)] text-[28px] leading-[0.95] font-normal tracking-[0.01em] uppercase">
        Make a donation
      </h2>
      <p className="mt-1.5 text-[13px] text-[#0E0E0E]/65">A one-off contribution, of any size.</p>
      {donated ? <p className="mt-3 text-[13px] text-[#A6342A]">Thank you. Your donation is complete.</p> : null}
      <div className="mt-5 flex gap-2.5">
        {PRESETS.map((amount) => (
          <button
            key={amount}
            type="button"
            onClick={() => setChoice(amount)}
            className={`${amountButton} ${choice === amount ? selected : ""}`}
          >
            £{amount}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setChoice("other")}
          className={`${amountButton} tracking-[0.08em] uppercase ${choice === "other" ? selected : ""}`}
        >
          Other
        </button>
      </div>
      {choice === "other" ? (
        <label className="mt-3 flex items-center gap-3 text-[11px] tracking-[0.14em] text-[#0E0E0E]/50 uppercase">
          Enter amount (£)
          <input
            type="number"
            min={1}
            step={1}
            value={custom}
            onChange={(event) => setCustom(event.target.value)}
            placeholder="e.g. 25"
            className="w-full border border-[#0E0E0E]/25 bg-transparent px-3 py-2 text-[14px] tracking-normal text-[#0E0E0E] normal-case outline-none focus:border-[#0E0E0E]"
          />
        </label>
      ) : null}
      <button
        type="button"
        disabled={pending}
        onClick={donate}
        className="mt-4 w-full bg-[#0E0E0E] px-6 py-3.5 text-[12px] font-semibold tracking-[0.16em] text-[#F4EFE4] uppercase hover:bg-[#A6342A] disabled:opacity-60"
      >
        {pending && !ask ? "Opening checkout" : "Donate now"}
      </button>
      {error && !ask ? <p className="mt-3 text-[13px] text-[#A6342A]">{error}</p> : null}

      <dialog
        ref={dialogRef}
        aria-labelledby="guest-donation-title"
        onClose={() => setAsk(false)}
        onCancel={(event) => {
          if (pending) event.preventDefault();
        }}
        className="w-[min(100%-2.5rem,420px)] border-[1.5px] border-[#0E0E0E] bg-[#F4EFE4] p-6 text-[#0E0E0E] shadow-[10px_10px_0_#E3DAC7] backdrop:bg-[#0E0E0E]/45"
      >
        <form onSubmit={continueAsGuest}>
          <h3
            id="guest-donation-title"
            className="font-[family-name:var(--font-anton)] text-[28px] leading-[0.95] font-normal tracking-[0.01em] uppercase"
          >
            Who is giving
          </h3>
          <p className="mt-2 text-[13px] text-[#0E0E0E]/65">Add your name and email, or prefer not to say.</p>
          <label className="mt-5 block text-[11px] tracking-[0.14em] text-[#0E0E0E]/50 uppercase">
            Name
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              disabled={withheld || pending}
              autoFocus
              className={field}
            />
          </label>
          <label className="mt-3 block text-[11px] tracking-[0.14em] text-[#0E0E0E]/50 uppercase">
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={withheld || pending}
              className={field}
            />
          </label>
          <label className="mt-4 flex items-center gap-2 text-[14px]">
            <input
              type="checkbox"
              checked={withheld}
              disabled={pending}
              onChange={(event) => setWithheld(event.target.checked)}
            />
            Prefer not to say
          </label>
          {error && ask ? <p className="mt-3 text-[13px] text-[#A6342A]">{error}</p> : null}
          <div className="mt-5 flex gap-2.5">
            <button
              type="submit"
              disabled={pending}
              className="flex-1 bg-[#0E0E0E] px-4 py-3 text-[12px] font-semibold tracking-[0.16em] text-[#F4EFE4] uppercase hover:bg-[#A6342A] disabled:opacity-60"
            >
              {pending ? "Opening checkout" : "Continue"}
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => setAsk(false)}
              className="border border-[#0E0E0E] px-4 py-3 text-[12px] font-semibold tracking-[0.16em] uppercase disabled:opacity-60"
            >
              Cancel
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
