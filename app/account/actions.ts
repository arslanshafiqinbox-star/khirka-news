"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { billingPortalUrl, originFrom } from "@/lib/billing";
import { SESSION_COOKIE, sessionCookieOptions, sessionUserId } from "@/lib/session";
import { findUserRecordById } from "@/lib/users";

export async function managePayment() {
  const userId = await sessionUserId();
  if (!userId) redirect("/sign-in");
  const record = await findUserRecordById(userId);
  if (!record?.stripe_customer_id) redirect("/support");

  const headerList = await headers();
  let url = "";
  try {
    url = await billingPortalUrl(record.stripe_customer_id, `${originFrom((name) => headerList.get(name))}/account`);
  } catch {
    redirect("/account?billing=unavailable");
  }
  redirect(url);
}

export async function signOut() {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, "", { ...sessionCookieOptions(), maxAge: 0 });
  redirect("/");
}
