import { NextRequest, NextResponse } from "next/server";
import { createCategory, listCategories } from "@/lib/categories";
import { denyUnlessSuperAdmin } from "@/lib/super-admin";

function jsonError(message: string, status: number) {
  return NextResponse.json({ ok: false, message }, { status });
}

export async function GET() {
  const denied = await denyUnlessSuperAdmin();
  if (denied) return denied;
  try {
    const categories = await listCategories();
    return NextResponse.json({ ok: true, count: categories.length, categories });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return jsonError(message, 500);
  }
}

export async function POST(request: NextRequest) {
  const denied = await denyUnlessSuperAdmin();
  if (denied) return denied;
  try {
    const body = (await request.json()) as { name?: string };
    const result = await createCategory(body);
    if ("error" in result) return jsonError(result.error, result.status);
    return NextResponse.json({ ok: true, category: result }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return jsonError(message, 500);
  }
}
