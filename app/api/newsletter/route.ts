import { NextRequest, NextResponse } from "next/server";
import { addNewsletterEmail, listNewsletterEmails } from "@/lib/newsletter";
import { denyUnlessSuperAdmin } from "@/lib/super-admin";

export async function GET() {
  const denied = await denyUnlessSuperAdmin();
  if (denied) return denied;
  try {
    const emails = await listNewsletterEmails();
    return NextResponse.json({ ok: true, count: emails.length, emails });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ ok: false, message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { email?: string };
    const result = await addNewsletterEmail(body.email ?? "");
    if ("error" in result) {
      return NextResponse.json({ ok: false, message: result.error }, { status: result.status });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ ok: false, message }, { status: 500 });
  }
}
