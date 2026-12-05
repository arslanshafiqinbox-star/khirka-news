import { NextResponse } from "next/server";
import { listAdminComments } from "@/lib/comments";
import { denyUnlessSuperAdmin } from "@/lib/super-admin";

export async function GET() {
  const denied = await denyUnlessSuperAdmin();
  if (denied) return denied;
  try {
    const comments = await listAdminComments();
    return NextResponse.json({ ok: true, count: comments.length, comments });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ ok: false, message }, { status: 500 });
  }
}
