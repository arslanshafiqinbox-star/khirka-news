import { NextRequest, NextResponse } from "next/server";
import { deleteProduct, getProduct, updateProduct } from "@/lib/products";
import { denyUnlessSuperAdmin } from "@/lib/super-admin";

function jsonError(message: string, status: number) {
  return NextResponse.json({ ok: false, message }, { status });
}

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const product = await getProduct(id);
    if (!product) return jsonError("product not found", 404);
    return NextResponse.json({ ok: true, product });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return jsonError(message, 500);
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  const denied = await denyUnlessSuperAdmin();
  if (denied) return denied;
  try {
    const { id } = await context.params;
    const body = (await request.json()) as {
      title?: string;
      price?: number | string;
      description?: string;
      product?: string;
      image_url?: string;
      listing_no?: number | string;
      category_id?: string;
    };
    const result = await updateProduct(id, body);
    if ("error" in result) return jsonError(result.error, result.status);
    return NextResponse.json({ ok: true, product: result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return jsonError(message, 500);
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const denied = await denyUnlessSuperAdmin();
  if (denied) return denied;
  try {
    const { id } = await context.params;
    const result = await deleteProduct(id);
    if ("error" in result) return jsonError(result.error, result.status);
    return NextResponse.json({ ok: true, deleted: id });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return jsonError(message, 500);
  }
}
