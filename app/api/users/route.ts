import { NextRequest, NextResponse } from "next/server";
import { denyUnlessSuperAdmin } from "@/lib/super-admin";
import { createUser, isDuplicateKey, listUsers, type UserWriteInput } from "@/lib/users";

function jsonError(message: string, status: number) {
  return NextResponse.json({ ok: false, message }, { status });
}

export async function GET() {
  const denied = await denyUnlessSuperAdmin();
  if (denied) return denied;
  try {
    const users = await listUsers();
    return NextResponse.json({ ok: true, count: users.length, users });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return jsonError(message, 500);
  }
}

export async function POST(request: NextRequest) {
  const denied = await denyUnlessSuperAdmin();
  if (denied) return denied;
  try {
    const body = (await request.json()) as UserWriteInput;
    const result = await createUser(body);
    if ("error" in result) return jsonError(result.error, result.status);
    return NextResponse.json({ ok: true, user: result.user }, { status: 201 });
  } catch (error) {
    if (isDuplicateKey(error)) return jsonError("an account with that email already exists", 409);
    const message = error instanceof Error ? error.message : "Unknown error";
    return jsonError(message, 500);
  }
}
