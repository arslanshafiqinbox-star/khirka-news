import { NextResponse } from "next/server";
import { sessionUserId } from "@/lib/session";
import { findUserRecordById } from "@/lib/users";

export async function denyUnlessSuperAdmin() {
  const userId = await sessionUserId();
  if (!userId) {
    return NextResponse.json({ ok: false, message: "Sign in as the super admin." }, { status: 401 });
  }
  const record = await findUserRecordById(userId);
  if (record?.role !== "superadmin") {
    return NextResponse.json({ ok: false, message: "Only the super admin can do this." }, { status: 403 });
  }
  return null;
}
