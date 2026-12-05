import { NextRequest, NextResponse } from "next/server";
import { beginSubscription, requestOrigin } from "@/lib/billing";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      first_name?: string;
      last_name?: string;
      email?: string;
      password?: string;
    };
    const result = await beginSubscription({
      firstName: body.first_name ?? "",
      lastName: body.last_name ?? "",
      email: body.email ?? "",
      password: body.password ?? "",
      origin: requestOrigin(request),
    });
    if ("error" in result) {
      return NextResponse.json({ ok: false, message: result.error }, { status: result.status });
    }
    if ("alreadyActive" in result) {
      return NextResponse.json({ ok: true, alreadyActive: true, user: result.user });
    }
    return NextResponse.json({ ok: true, url: result.url });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ ok: false, message }, { status: 500 });
  }
}
