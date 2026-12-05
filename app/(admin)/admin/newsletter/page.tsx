import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { listNewsletterEmails } from "@/lib/newsletter";
import { sessionUserId } from "@/lib/session";
import { findUserRecordById } from "@/lib/users";

export const metadata: Metadata = {
  title: "Newsletter — Khirka News Admin",
};

const when = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/London",
});

export default async function AdminNewsletterPage() {
  const userId = await sessionUserId();
  const record = userId ? await findUserRecordById(userId) : null;
  if (record?.role !== "superadmin") redirect("/admin");

  const emails = await listNewsletterEmails();

  return (
    <main className="mx-auto w-full max-w-[1080px] flex-1 px-5 py-12 sm:px-8">
      <section>
        <h2 className="font-[family-name:var(--font-anton)] text-[clamp(2rem,4vw,2.7rem)] leading-[0.9] font-normal tracking-[0.01em] uppercase">
          Newsletter
        </h2>
        <p className="mt-3 text-[14px] text-[#0E0E0E]/65">Email addresses collected from the footer signup.</p>
        <div className="mt-8 overflow-x-auto">
          <table className="w-full border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b-[1.5px] border-[#0E0E0E] text-[11px] tracking-[0.16em] text-[#0E0E0E]/50 uppercase">
                <th className="py-3 pr-4 font-medium">Date</th>
                <th className="py-3 font-medium">Email</th>
              </tr>
            </thead>
            <tbody>
              {emails.length === 0 ? (
                <tr>
                  <td colSpan={2} className="py-6 text-[#0E0E0E]/60">
                    No newsletter signups yet.
                  </td>
                </tr>
              ) : (
                emails.map((item) => (
                  <tr key={item.id} className="border-b border-[#0E0E0E]/15">
                    <td className="py-4 pr-4 whitespace-nowrap">{when.format(new Date(item.created_at))}</td>
                    <td className="py-4">{item.email}</td>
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
