import { NextRequest, NextResponse } from "next/server";
import { commentViewer, setCommentStatus, VOTER_COOKIE, ensureVoterKey, reactToComment } from "@/lib/comments";

type Context = { params: Promise<{ id: string }> };

function voterCookie(response: NextResponse, value: string) {
  response.cookies.set(VOTER_COOKIE, value, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
}

export async function POST(request: NextRequest, context: Context) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as { reaction?: string };
    if (body.reaction !== "like" && body.reaction !== "dislike") {
      return NextResponse.json({ ok: false, message: "Choose like or dislike." }, { status: 400 });
    }
    const viewer = await commentViewer();
    const voter = await ensureVoterKey(viewer.voterKey);
    const result = await reactToComment(id, body.reaction, voter.key);
    if ("error" in result) {
      return NextResponse.json({ ok: false, message: result.error }, { status: result.status });
    }
    const response = NextResponse.json({ ok: true, ...result });
    if (voter.cookie) voterCookie(response, voter.cookie);
    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ ok: false, message }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, context: Context) {
  try {
    const viewer = await commentViewer();
    if (!viewer.moderate) {
      return NextResponse.json({ ok: false, message: "Only an admin can do this." }, { status: viewer.userId ? 403 : 401 });
    }
    const { id } = await context.params;
    const body = (await request.json()) as { status?: string };
    const result = await setCommentStatus(id, body.status ?? "");
    if ("error" in result) {
      return NextResponse.json({ ok: false, message: result.error }, { status: result.status });
    }
    return NextResponse.json({ ok: true, comment: result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ ok: false, message }, { status: 500 });
  }
}
