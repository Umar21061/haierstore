import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "electronics_admin";
function signature(value: string) {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET is missing");
  return createHmac("sha256", secret).update(value).digest("hex");
}
export function createAdminToken() {
  const value = `${Date.now()}`;
  return `${value}.${signature(value)}`;
}
export function verifyToken(token?: string) {
  if (!token) return false;
  const [value, sig] = token.split(".");
  if (!value || !sig || Date.now() - Number(value) > 1000 * 60 * 60 * 24 * 7) return false;
  const expected = signature(value);
  try {
    return timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  } catch { return false; }
}
export async function isAdmin() {
  const jar = await cookies();
  return verifyToken(jar.get(COOKIE)?.value);
}
export const adminCookieName = COOKIE;
