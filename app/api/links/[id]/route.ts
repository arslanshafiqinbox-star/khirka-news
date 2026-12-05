import { NextRequest, NextResponse } from "next/server";
import { deleteLink, getLink, updateLink } from "@/lib/links";
import { denyUnlessSuperAdmin } from "@/lib/super-admin";

function jsonError(message: string, status: number) {
  return NextResponse.json({ ok: false, message }, { status });
}

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, context: RouteContext) {
  const denied = await denyUnlessSuperAdmin();
  if (denied) return denied;
  try {
    const { id } = await context.params;
    const link = await getLink(id);
    if (!link) return jsonError("link not found", 404);
    return NextResponse.json({ ok: true, link });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return jsonError(message, 500);
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  const denied = await denyUnlessSuperAdmin();
  if (denied) return denied;
  try {
    const { id } = await context.params;
    const body = (await request.json()) as {
      name?: string;
      heading?: string;
      sub_heading?: string;
      ranking?: number | string;
    };
    const result = await updateLink(id, body);
    if ("error" in result) return jsonError(result.error, result.status);
    return NextResponse.json({ ok: true, link: result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return jsonError(message, 500);
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const denied = await denyUnlessSuperAdmin();
  if (denied) return denied;
  try {
    const { id } = await context.params;
    const result = await deleteLink(id);
    if ("error" in result) return jsonError(result.error, result.status);
    return NextResponse.json({ ok: true, deleted: id });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return jsonError(message, 500);
  }
}
