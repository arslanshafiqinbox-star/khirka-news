import { NextRequest, NextResponse } from "next/server";
import { createArticle, listArticleCards, listArticles, type ArticleInput } from "@/lib/articles";
import { denyUnlessSuperAdmin } from "@/lib/super-admin";

function jsonError(message: string, status: number) {
  return NextResponse.json({ ok: false, message }, { status });
}

export async function GET(request: NextRequest) {
  const linkId = request.nextUrl.searchParams.get("link_id")?.trim();
  if (linkId) {
    try {
      const articles = await listArticleCards(linkId);
      return NextResponse.json({ ok: true, count: articles.length, articles });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      return jsonError(message, 500);
    }
  }
  const denied = await denyUnlessSuperAdmin();
  if (denied) return denied;
  try {
    const articles = await listArticles();
    return NextResponse.json({ ok: true, count: articles.length, articles });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return jsonError(message, 500);
  }
}

export async function POST(request: NextRequest) {
  const denied = await denyUnlessSuperAdmin();
  if (denied) return denied;
  try {
    const body = (await request.json()) as ArticleInput;
    const result = await createArticle(body);
    if ("error" in result) return jsonError(result.error, result.status);
    return NextResponse.json({ ok: true, article: result }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return jsonError(message, 500);
  }
}
