import { NextRequest, NextResponse } from "next/server";
import { sessionCookieOptions, SESSION_COOKIE, signSession } from "@/lib/session";
import { authenticateUser } from "@/lib/users";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { email?: string; password?: string };
    const email = body.email?.trim() ?? "";
    const password = body.password ?? "";
    if (!email || !password) {
      return NextResponse.json(
        { ok: false, message: "Email and password are required." },
        { status: 400 }
      );
    }

    const user = await authenticateUser(email, password);
    if (!user) {
      return NextResponse.json(
        { ok: false, message: "Email or password is wrong." },
        { status: 401 }
      );
    }
    if (user.role !== "superadmin") {
      return NextResponse.json(
        { ok: false, message: "Only the super admin can sign in here." },
        { status: 403 }
      );
    }

    const response = NextResponse.json({ ok: true, user });
    response.cookies.set(SESSION_COOKIE, signSession(user.id), sessionCookieOptions());
    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ ok: false, message }, { status: 500 });
  }
}
