import { NextRequest, NextResponse } from "next/server";
import { createLink, listLinks } from "@/lib/links";
import { denyUnlessSuperAdmin } from "@/lib/super-admin";

function jsonError(message: string, status: number) {
  return NextResponse.json({ ok: false, message }, { status });
}

export async function GET() {
  try {
    const links = await listLinks();
    return NextResponse.json({ ok: true, count: links.length, links });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return jsonError(message, 500);
  }
}

export async function POST(request: NextRequest) {
  const denied = await denyUnlessSuperAdmin();
  if (denied) return denied;
  try {
    const body = (await request.json()) as {
      name?: string;
      heading?: string;
      sub_heading?: string;
      ranking?: number | string;
    };
    const result = await createLink(body);
    if ("error" in result) return jsonError(result.error, result.status);
    return NextResponse.json({ ok: true, link: result }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return jsonError(message, 500);
  }
}
