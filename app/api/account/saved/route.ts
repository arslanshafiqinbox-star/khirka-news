import { NextRequest, NextResponse } from "next/server";
import { readSession, SESSION_COOKIE } from "@/lib/session";
import { getArticle } from "@/lib/articles";
import { toggleSavedArticle } from "@/lib/users";

export async function POST(request: NextRequest) {
  const userId = readSession(request.cookies.get(SESSION_COOKIE)?.value);
  if (!userId) {
    return NextResponse.json({ ok: false, message: "Sign in to save an article." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { article_id?: string };
    const articleId = body.article_id?.trim() ?? "";
    const article = await getArticle(articleId);
    if (!article) {
      return NextResponse.json({ ok: false, message: "article not found" }, { status: 404 });
    }
    const result = await toggleSavedArticle(userId, articleId);
    if ("error" in result) {
      return NextResponse.json({ ok: false, message: result.error }, { status: result.status });
    }
    return NextResponse.json({ ok: true, saved: result.saved });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ ok: false, message }, { status: 500 });
  }
}
