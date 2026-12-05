import { NextRequest, NextResponse } from "next/server";
import { beginShopOrder, requestOrigin } from "@/lib/billing";
import { listPaidOrders } from "@/lib/orders";
import { denyUnlessSuperAdmin } from "@/lib/super-admin";

function jsonError(message: string, status: number) {
  return NextResponse.json({ ok: false, message }, { status });
}

export async function GET() {
  const denied = await denyUnlessSuperAdmin();
  if (denied) return denied;
  try {
    const orders = await listPaidOrders();
    return NextResponse.json({ ok: true, count: orders.length, orders });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return jsonError(message, 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      email?: string;
      phone?: string;
      address?: string;
      items?: { id?: string; qty?: number }[];
    };
    const result = await beginShopOrder(body, requestOrigin(request));
    if ("error" in result) return jsonError(result.error, result.status);
    return NextResponse.json({ ok: true, url: result.url });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return jsonError(message, 500);
  }
}
