import { NextRequest, NextResponse } from "next/server";
import { beginDonation, requestOrigin } from "@/lib/billing";
import { sessionUserId } from "@/lib/session";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      amount?: number | string;
      name?: string;
      email?: string;
      anonymous?: boolean;
    };
    const result = await beginDonation(Number(body.amount), requestOrigin(request), {
      userId: await sessionUserId(),
      name: body.name,
      email: body.email,
      anonymous: body.anonymous === true,
    });
    if ("error" in result) {
      return NextResponse.json({ ok: false, message: result.error }, { status: result.status });
    }
    return NextResponse.json({ ok: true, url: result.url });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ ok: false, message }, { status: 500 });
  }
}
