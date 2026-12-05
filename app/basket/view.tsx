"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { type BasketItem, readBasket, writeBasket } from "@/lib/basket";

const field =
  "mt-1.5 w-full border-[1.5px] border-[#0E0E0E] bg-transparent px-3 py-2.5 text-[14px] outline-none focus:border-[#A6342A]";
const label = "mt-4 block text-[11px] tracking-[0.16em] text-[#0E0E0E]/50 uppercase";

export default function BasketView() {
  const [items, setItems] = useState<BasketItem[]>([]);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setItems(readBasket());
  }, []);

  function update(next: BasketItem[]) {
    setItems(next);
    writeBasket(next);
  }

  if (!items.length) {
    return (
      <p className="mt-8 text-[16px] text-[#0E0E0E]/70">
        Your basket is empty.{" "}
        <Link href="/shop" className="underline">
          Continue shopping
        </Link>
      </p>
    );
  }

  const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);

  async function checkout(event: FormEvent) {
    event.preventDefault();
    setError("");
    setPending(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          phone,
          address,
          items: items.map((item) => ({ id: item.id, qty: item.qty })),
        }),
      });
      const payload = (await response.json()) as { ok?: boolean; url?: string; message?: string };
      if (!response.ok || !payload.url) {
        setError(payload.message || "Could not start checkout.");
        return;
      }
      window.location.assign(payload.url);
    } catch {
      setError("Could not reach Khirka.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mt-8 max-w-[720px]">
      <ul className="border-t border-[#0E0E0E]">
        {items.map((item) => (
          <li key={item.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-b border-[#0E0E0E]/15 py-4">
            <div>
              <Link href={`/shop/${item.id}`} className="text-[16px] hover:text-[#A6342A]">
                {item.title}
              </Link>
              <p className="mt-1 text-[13px] text-[#0E0E0E]/55">{money(item.price)}</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center border border-[#0E0E0E]">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  className="h-9 w-8"
                  onClick={() =>
                    update(
                      item.qty <= 1
                        ? items.filter((line) => line.id !== item.id)
                        : items.map((line) => (line.id === item.id ? { ...line, qty: line.qty - 1 } : line))
                    )
                  }
                >
                  −
                </button>
                <span className="w-7 text-center text-[14px]">{item.qty}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  className="h-9 w-8"
                  onClick={() => update(items.map((line) => (line.id === item.id ? { ...line, qty: line.qty + 1 } : line)))}
                >
                  +
                </button>
              </div>
              <span className="w-16 text-right text-[14px]">{money(item.price * item.qty)}</span>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-6 flex justify-between border-t-2 border-[#0E0E0E] pt-4 text-[16px]">
        <span>Total</span>
        <span>{money(total)}</span>
      </p>
      <form onSubmit={checkout} className="mt-8 border-t border-[#0E0E0E]/20 pt-6">
        <h2 className="font-[family-name:var(--font-anton)] text-[28px] leading-[0.95] font-normal tracking-[0.01em] uppercase">
          Checkout
        </h2>
        <label className={label}>
          Email
          <input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} className={field} />
        </label>
        <label className={label}>
          Number
          <input
            type="tel"
            required
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="Phone number"
            className={field}
          />
        </label>
        <label className={label}>
          Address
          <textarea
            required
            rows={4}
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            className={field}
          />
        </label>
        <button
          type="submit"
          disabled={pending}
          className="mt-5 w-full bg-[#0E0E0E] px-6 py-3.5 text-[12px] font-semibold tracking-[0.16em] text-[#F4EFE4] uppercase hover:bg-[#A6342A] disabled:opacity-60"
        >
          {pending ? "Opening checkout" : "Checkout"}
        </button>
        {error ? <p className="mt-3 text-[13px] text-[#A6342A]">{error}</p> : null}
      </form>
      <Link href="/shop" className="mt-6 inline-block text-[13px] underline">
        Continue shopping
      </Link>
    </div>
  );
}

function money(price: number) {
  return `£${Number.isInteger(price) ? price : price.toFixed(2)}`;
}
