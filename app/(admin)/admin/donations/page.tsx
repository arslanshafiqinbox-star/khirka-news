import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { listDonations } from "@/lib/donations";
import { sessionUserId } from "@/lib/session";
import { findUserRecordById } from "@/lib/users";

export const metadata: Metadata = {
  title: "Donations — Khirka News Admin",
};

const when = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/London",
});

function money(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: currency.toUpperCase(),
    }).format(amount);
  } catch {
    return `£${amount.toFixed(2)}`;
  }
}

export default async function AdminDonationsPage() {
  const userId = await sessionUserId();
  const record = userId ? await findUserRecordById(userId) : null;
  if (record?.role !== "superadmin") redirect("/admin");

  const donations = await listDonations();

  return (
    <main className="mx-auto w-full max-w-[1080px] flex-1 px-5 py-12 sm:px-8">
      <section>
        <h2 className="font-[family-name:var(--font-anton)] text-[clamp(2rem,4vw,2.7rem)] leading-[0.9] font-normal tracking-[0.01em] uppercase">
          Donations
        </h2>
        <p className="mt-3 text-[14px] text-[#0E0E0E]/65">Completed checkout payments only.</p>
        <div className="mt-8 overflow-x-auto">
          <table className="w-full border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b-[1.5px] border-[#0E0E0E] text-[11px] tracking-[0.16em] text-[#0E0E0E]/50 uppercase">
                <th className="py-3 pr-4 font-medium">Date</th>
                <th className="py-3 pr-4 font-medium">Name</th>
                <th className="py-3 pr-4 font-medium">Email</th>
                <th className="py-3 pr-4 font-medium">Amount</th>
                <th className="py-3 font-medium">Account</th>
              </tr>
            </thead>
            <tbody>
              {donations.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 text-[#0E0E0E]/60">
                    No completed donations yet.
                  </td>
                </tr>
              ) : (
                donations.map((donation) => (
                  <tr key={donation.id} className="border-b border-[#0E0E0E]/15">
                    <td className="py-4 pr-4 whitespace-nowrap">{when.format(new Date(donation.paid_at))}</td>
                    <td className="py-4 pr-4">{donation.withheld ? "Prefer not to say" : donation.name || "—"}</td>
                    <td className="py-4 pr-4">{donation.withheld ? "Prefer not to say" : donation.email || "—"}</td>
                    <td className="py-4 pr-4 tabular-nums">{money(donation.amount, donation.currency)}</td>
                    <td className="py-4">{donation.account_email || "—"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
