import { NextRequest, NextResponse } from "next/server";
import { createProduct, listProducts } from "@/lib/products";
import { denyUnlessSuperAdmin } from "@/lib/super-admin";

function jsonError(message: string, status: number) {
  return NextResponse.json({ ok: false, message }, { status });
}

export async function GET() {
  try {
    const products = await listProducts();
    return NextResponse.json({ ok: true, count: products.length, products });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return jsonError(message, 500);
  }
}

export async function POST(request: NextRequest) {
  const denied = await denyUnlessSuperAdmin();
  if (denied) return denied;
  try {
    const body = (await request.json()) as {
      title?: string;
      price?: number | string;
      description?: string;
      product?: string;
      image_url?: string;
      listing_no?: number | string;
      category_id?: string;
    };
    const result = await createProduct(body);
    if ("error" in result) return jsonError(result.error, result.status);
    return NextResponse.json({ ok: true, product: result }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return jsonError(message, 500);
  }
}
