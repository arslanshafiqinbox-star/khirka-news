import { NextRequest, NextResponse } from "next/server";
import { commentViewer, createComment, listArticleComments } from "@/lib/comments";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, context: Context) {
  try {
    const { id } = await context.params;
    const comments = await listArticleComments(id, await commentViewer());
    return NextResponse.json({ ok: true, comments });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ ok: false, message }, { status: 500 });
  }
}

export async function POST(request: NextRequest, context: Context) {
  try {
    const { id } = await context.params;
    const viewer = await commentViewer();
    if (!viewer.userId) {
      return NextResponse.json({ ok: false, message: "Sign in to comment." }, { status: 401 });
    }
    const body = (await request.json()) as { body?: string; parent_id?: string | null };
    const result = await createComment({
      articleId: id,
      userId: viewer.userId,
      body: body.body ?? "",
      parentId: body.parent_id,
    });
    if ("error" in result) {
      return NextResponse.json({ ok: false, message: result.error }, { status: result.status });
    }
    return NextResponse.json({ ok: true, comment: result }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ ok: false, message }, { status: 500 });
  }
}
