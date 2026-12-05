"use client";

import { useEffect, useState } from "react";

type OrderItem = { product_id: string; title: string; price: number; qty: number };

type OrderRecord = {
  id: string;
  code: string;
  email: string;
  phone: string;
  address: string;
  items: OrderItem[];
  total: number;
  currency: string;
  delivery: "delivered" | "not_delivered";
  paid_at: string;
};

const when = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/London",
});

function money(amount: number) {
  return `£${Number.isInteger(amount) ? amount : amount.toFixed(2)}`;
}

export default function OrdersTable() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [error, setError] = useState("");
  const [pending, setPending] = useState("");

  useEffect(() => {
    let ignore = false;
    fetch("/api/orders")
      .then((response) => response.json())
      .then((payload: { ok?: boolean; orders?: OrderRecord[]; message?: string }) => {
        if (ignore) return;
        if (!payload.ok || !payload.orders) {
          setError(payload.message || "Could not load orders.");
          return;
        }
        setOrders(payload.orders);
      })
      .catch(() => {
        if (!ignore) setError("Could not reach Khirka.");
      });
    return () => {
      ignore = true;
    };
  }, []);

  function toggle(order: OrderRecord) {
    if (pending) return;
    void setDelivery(order, order.delivery === "delivered" ? "not_delivered" : "delivered");
  }

  async function setDelivery(order: OrderRecord, delivery: OrderRecord["delivery"]) {
    if (order.delivery === delivery) return;
    setError("");
    setPending(order.code);
    try {
      const response = await fetch(`/api/orders/${encodeURIComponent(order.code)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ delivery }),
      });
      const payload = (await response.json()) as { ok?: boolean; order?: OrderRecord; message?: string };
      if (!response.ok || !payload.order) {
        setError(payload.message || "Could not update the order.");
        return;
      }
      setOrders((current) => current.map((item) => (item.code === order.code ? payload.order! : item)));
    } catch {
      setError("Could not reach Khirka.");
    } finally {
      setPending("");
    }
  }

  return (
    <section>
      <h2 className="font-[family-name:var(--font-anton)] text-[clamp(2rem,4vw,2.7rem)] leading-[0.9] font-normal tracking-[0.01em] uppercase">
        Orders
      </h2>
      <p className="mt-3 text-[14px] text-[#0E0E0E]/65">Paid basket checkouts. Click a row to switch it between delivered and not delivered.</p>
      {error ? <p className="mt-3 text-[13px] text-[#A6342A]">{error}</p> : null}
      <div className="mt-8 overflow-x-auto">
        <table className="w-full min-w-[860px] border-collapse text-left text-[14px]">
          <thead>
            <tr className="border-b-[1.5px] border-[#0E0E0E] text-[11px] tracking-[0.16em] text-[#0E0E0E]/50 uppercase">
              <th className="py-3 pr-4 font-medium">Order</th>
              <th className="py-3 pr-4 font-medium">Date</th>
              <th className="py-3 pr-4 font-medium">Email</th>
              <th className="py-3 pr-4 font-medium">Number</th>
              <th className="py-3 pr-4 font-medium">Address</th>
              <th className="py-3 pr-4 font-medium">Items</th>
              <th className="py-3 pr-4 font-medium">Total</th>
              <th className="py-3 font-medium">Delivery</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-6 text-[#0E0E0E]/60">
                  No paid orders yet.
                </td>
              </tr>
            ) : (
              orders.map((order) => {
                const delivered = order.delivery === "delivered";
                const busy = pending === order.code;
                return (
                  <tr
                    key={order.id}
                    role="switch"
                    aria-checked={delivered}
                    aria-label={`${order.code}, ${delivered ? "delivered" : "not delivered"}`}
                    tabIndex={busy ? -1 : 0}
                    onClick={() => toggle(order)}
                    onKeyDown={(event) => {
                      if (event.key !== "Enter" && event.key !== " ") return;
                      event.preventDefault();
                      toggle(order);
                    }}
                    className={`cursor-pointer border-b align-top outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#A6342A] ${
                      delivered
                        ? "border-[#F4EFE4]/20 bg-[#0E0E0E] text-[#F4EFE4]"
                        : "border-[#0E0E0E]/15 hover:bg-[#E3DAC7]"
                    } ${busy ? "opacity-50" : ""}`}
                  >
                    <td className="py-4 pr-4 pl-3 font-medium tracking-[0.04em]">{order.code}</td>
                    <td className="py-4 pr-4 whitespace-nowrap">{when.format(new Date(order.paid_at))}</td>
                    <td className="py-4 pr-4">{order.email}</td>
                    <td className="py-4 pr-4 whitespace-nowrap">{order.phone}</td>
                    <td className="max-w-[220px] py-4 pr-4 whitespace-pre-wrap">{order.address}</td>
                    <td className="py-4 pr-4">
                      <ul>
                        {order.items.map((item) => (
                          <li key={item.product_id}>
                            {item.qty} × {item.title}
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td className="py-4 pr-4 tabular-nums whitespace-nowrap">{money(order.total)}</td>
                    <td className="py-4 pr-3">
                      <span className="inline-flex items-center gap-3 text-[11px] font-medium tracking-[0.14em] uppercase">
                        <span
                          aria-hidden
                          className={`relative h-6 w-11 shrink-0 border ${delivered ? "border-[#F4EFE4] bg-[#A6342A]" : "border-current"}`}
                        >
                          <span className={`absolute top-0.5 size-4 ${delivered ? "right-0.5 bg-[#F4EFE4]" : "left-0.5 bg-current"}`} />
                        </span>
                        {delivered ? "Delivered" : "Not delivered"}
                      </span>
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
