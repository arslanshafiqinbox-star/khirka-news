import { NextRequest, NextResponse } from "next/server";
import { setOrderDelivery } from "@/lib/orders";
import { denyUnlessSuperAdmin } from "@/lib/super-admin";

type Context = { params: Promise<{ code: string }> };

export async function PATCH(request: NextRequest, context: Context) {
  const denied = await denyUnlessSuperAdmin();
  if (denied) return denied;
  try {
    const { code } = await context.params;
    const body = (await request.json()) as { delivery?: string };
    const result = await setOrderDelivery(decodeURIComponent(code), body.delivery ?? "");
    if ("error" in result) {
      return NextResponse.json({ ok: false, message: result.error }, { status: result.status });
    }
    return NextResponse.json({ ok: true, order: result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ ok: false, message }, { status: 500 });
  }
}
