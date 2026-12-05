import type { Metadata } from "next";
import { sessionUserId } from "@/lib/session";
import { findUserRecordById } from "@/lib/users";
import AdminLogin from "../auth";

export const metadata: Metadata = {
  title: "Admin — Khirka",
  description: "Super admin sign-in.",
};

const display =
  "font-[family-name:var(--font-anton)] font-normal uppercase tracking-[0.01em] leading-[0.9]";

export default async function AdminPage() {
  const userId = await sessionUserId();
  const record = userId ? await findUserRecordById(userId) : null;
  if (record?.role === "superadmin") {
    return <main className="flex-1" />;
  }

  return (
    <main className="mx-auto w-full max-w-[720px] flex-1 px-5 py-16 sm:px-8">
      <p className="text-[11px] font-semibold tracking-[0.14em] text-[#A6342A] uppercase">Admin</p>
      <h1 className={`${display} mt-3 text-[clamp(2.6rem,5.4vw,5.15rem)]`}>Super admin</h1>
      <p className="mt-5 font-[family-name:var(--font-hero-serif)] text-[18px] italic text-[#0E0E0E]/75">
        Only the super admin can pass.
      </p>
      <AdminLogin blockedEmail={record?.email ?? null} />
    </main>
  );
}
