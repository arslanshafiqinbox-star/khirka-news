import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { sessionUserId } from "@/lib/session";
import { findUserRecordById } from "@/lib/users";
import CommentsTable from "./table";

export const metadata: Metadata = {
  title: "Comments — Khirka News Admin",
};

export default async function AdminCommentsPage() {
  const userId = await sessionUserId();
  const record = userId ? await findUserRecordById(userId) : null;
  if (record?.role !== "superadmin") redirect("/admin");

  return (
    <main className="mx-auto w-full max-w-[1180px] flex-1 px-5 py-12 sm:px-8">
      <CommentsTable />
    </main>
  );
}
