import { cookies } from "next/headers";
import { VERIFY_COOKIE, VERIFY_DAYS, checkVerify, passwordRecently, requiresCode, signVerify, verifyGateActive } from "./verify.ts";
import { createClient } from "./supabase/server";

// Solo server. Legge e scrive il cookie firmato che dice "questo dispositivo ha già confermato il codice".
export function verifySecret(): string | undefined {
  return process.env.AUTH_COOKIE_SECRET || undefined;
}

export function gateActive(): boolean {
  return verifyGateActive(verifySecret(), process.env.NODE_ENV);
}

export async function hasVerifiedDevice(userId: string): Promise<boolean> {
  if (!gateActive()) return true;
  const store = await cookies();
  return checkVerify(store.get(VERIFY_COOKIE)?.value, userId, verifySecret());
}

export async function markDeviceVerified(userId: string): Promise<boolean> {
  const secret = verifySecret();
  if (!secret) return !gateActive();
  const store = await cookies();
  store.set(VERIFY_COOKIE, await signVerify(userId, secret), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: VERIFY_DAYS * 86400,
  });
  return true;
}

// Questa sessione è nata da una password inserita da poco? Il token è controllato dal server di
// accesso (getUser) prima di leggerne il contenuto.
export async function sessionFromRecentPassword(): Promise<boolean> {
  const supabase = await createClient();
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) return false;
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) return false;
  try {
    const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8")) as { amr?: unknown };
    return passwordRecently(payload.amr);
  } catch {
    return false;
  }
}

export { requiresCode };
