import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE = "khirka_session";

function secret() {
  const value = process.env.AUTH_SECRET || process.env.STRIPE_SECRET_KEY || process.env.MONGODB_URI;
  if (!value) throw new Error("Missing session secret");
  return value;
}

export function signSession(userId: string) {
  const signature = createHmac("sha256", secret()).update(userId).digest("hex");
  return `${userId}.${signature}`;
}

export function readSession(token: string | undefined | null) {
  if (!token) return null;
  const dot = token.lastIndexOf(".");
  if (dot < 1) return null;
  const userId = token.slice(0, dot);
  const signature = token.slice(dot + 1);
  if (!/^[a-f0-9]{24}$/i.test(userId) || !/^[a-f0-9]{64}$/i.test(signature)) return null;
  const expected = createHmac("sha256", secret()).update(userId).digest("hex");
  const given = Buffer.from(signature, "hex");
  const wanted = Buffer.from(expected, "hex");
  if (given.length !== wanted.length || !timingSafeEqual(given, wanted)) return null;
  return userId;
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  };
}

export async function sessionUserId() {
  const jar = await cookies();
  return readSession(jar.get(SESSION_COOKIE)?.value);
}
