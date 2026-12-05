import { NextRequest, NextResponse } from "next/server";
import { deleteCategory, getCategory, updateCategory } from "@/lib/categories";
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
    const category = await getCategory(id);
    if (!category) return jsonError("category not found", 404);
    return NextResponse.json({ ok: true, category });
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
    const body = (await request.json()) as { name?: string };
    const result = await updateCategory(id, body);
    if ("error" in result) return jsonError(result.error, result.status);
    return NextResponse.json({ ok: true, category: result });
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
    const result = await deleteCategory(id);
    if ("error" in result) return jsonError(result.error, result.status);
    return NextResponse.json({ ok: true, deleted: id });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return jsonError(message, 500);
  }
}
