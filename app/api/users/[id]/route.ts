import { NextRequest, NextResponse } from "next/server";
import { denyUnlessSuperAdmin } from "@/lib/super-admin";
import { deleteUser, getUser, isDuplicateKey, updateUser, type UserWriteInput } from "@/lib/users";

function jsonError(message: string, status: number) {
  return NextResponse.json({ ok: false, message }, { status });
}

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, context: RouteContext) {
  const denied = await denyUnlessSuperAdmin();
  if (denied) return denied;
  try {
    const { id } = await context.params;
    const user = await getUser(id);
    if (!user) return jsonError("user not found", 404);
    return NextResponse.json({ ok: true, user });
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
    const body = (await request.json()) as UserWriteInput;
    const result = await updateUser(id, body);
    if ("error" in result) return jsonError(result.error, result.status);
    return NextResponse.json({ ok: true, user: result.user });
  } catch (error) {
    if (isDuplicateKey(error)) return jsonError("an account with that email already exists", 409);
    const message = error instanceof Error ? error.message : "Unknown error";
    return jsonError(message, 500);
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const denied = await denyUnlessSuperAdmin();
  if (denied) return denied;
  try {
    const { id } = await context.params;
    const result = await deleteUser(id);
    if ("error" in result) return jsonError(result.error, result.status);
    return NextResponse.json({ ok: true, deleted: id });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return jsonError(message, 500);
  }
}
