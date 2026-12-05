import { NextRequest, NextResponse } from "next/server";
import { readSession, SESSION_COOKIE } from "@/lib/session";
import { setUsername } from "@/lib/users";

export async function POST(request: NextRequest) {
  const userId = readSession(request.cookies.get(SESSION_COOKIE)?.value);
  if (!userId) {
    return NextResponse.json({ ok: false, message: "Sign in to choose a username." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { username?: string };
    const result = await setUsername(userId, body.username ?? "");
    if ("error" in result) {
      return NextResponse.json({ ok: false, message: result.error }, { status: result.status });
    }
    return NextResponse.json({ ok: true, user: result.user });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ ok: false, message }, { status: 500 });
  }
}
