import { NextRequest, NextResponse } from "next/server";
import { deleteArticle, getArticle, updateArticle, type ArticleInput } from "@/lib/articles";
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
    const article = await getArticle(id);
    if (!article) return jsonError("article not found", 404);
    return NextResponse.json({ ok: true, article });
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
    const body = (await request.json()) as ArticleInput;
    const result = await updateArticle(id, body);
    if ("error" in result) return jsonError(result.error, result.status);
    return NextResponse.json({ ok: true, article: result });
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
    const result = await deleteArticle(id);
    if ("error" in result) return jsonError(result.error, result.status);
    return NextResponse.json({ ok: true, deleted: id });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return jsonError(message, 500);
  }
}
