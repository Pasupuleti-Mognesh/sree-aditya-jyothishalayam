import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { isLocalAdminRequest } from "@/lib/admin-local";

export const adminSessionCookieName = "sree_admin_session";
const sessionLifetimeSeconds = 12 * 60 * 60;

function sessionSecret(): string | null {
  const secret = process.env.ADMIN_SESSION_SECRET?.trim();
  return secret && secret.length >= 32 ? secret : null;
}

function cookieValue(request: Request, name: string): string | null {
  const cookieHeader = request.headers.get("cookie");
  if (!cookieHeader) return null;

  for (const part of cookieHeader.split(";")) {
    const separator = part.indexOf("=");
    if (separator < 0 || part.slice(0, separator).trim() !== name) continue;
    try {
      return decodeURIComponent(part.slice(separator + 1).trim());
    } catch {
      return null;
    }
  }

  return null;
}

export function isSameOriginRequest(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;

  try {
    const requestUrl = new URL(request.url);
    const forwardedProtocol = request.headers.get("x-forwarded-proto")?.split(",")[0].trim().toLowerCase();
    const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0].trim();
    const host = forwardedHost || request.headers.get("host")?.trim() || requestUrl.host;
    const protocol = forwardedProtocol || requestUrl.protocol.slice(0, -1);
    if (protocol !== "http" && protocol !== "https") return false;

    return new URL(origin).origin === new URL(`${protocol}://${host}`).origin;
  } catch {
    return false;
  }
}

function hasValidSession(request: Request): boolean {
  const secret = sessionSecret();
  const cookie = cookieValue(request, adminSessionCookieName);
  if (!secret || !cookie) return false;

  const pieces = cookie.split(".");
  if (pieces.length !== 3) return false;

  const [expiresAtText, nonce, receivedSignature] = pieces;
  const expiresAt = Number(expiresAtText);
  if (!Number.isSafeInteger(expiresAt) || expiresAt <= Math.floor(Date.now() / 1000) || !nonce) return false;

  const expectedSignature = createHmac("sha256", secret).update(`${expiresAtText}.${nonce}`).digest("base64url");
  const expectedBytes = Buffer.from(expectedSignature);
  const receivedBytes = Buffer.from(receivedSignature);
  return expectedBytes.length === receivedBytes.length && timingSafeEqual(expectedBytes, receivedBytes);
}

export function isAdminRequest(request: Request): boolean {
  if (!isSameOriginRequest(request)) return false;
  if (isLocalAdminRequest(request)) return true;
  return hasValidSession(request);
}

export function createAdminSessionCookie(): string {
  const secret = sessionSecret();
  if (!secret) throw new Error("Admin sessions are not configured.");

  const expiresAt = Math.floor(Date.now() / 1000) + sessionLifetimeSeconds;
  const nonce = randomBytes(24).toString("base64url");
  const payload = `${expiresAt}.${nonce}`;
  const signature = createHmac("sha256", secret).update(payload).digest("base64url");
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${adminSessionCookieName}=${payload}.${signature}; HttpOnly; Path=/; SameSite=Strict; Max-Age=${sessionLifetimeSeconds}${secure}`;
}

export function clearAdminSessionCookie(): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${adminSessionCookieName}=; HttpOnly; Path=/; SameSite=Strict; Max-Age=0${secure}`;
}

export function adminLoginIsConfigured(): boolean {
  const password = process.env.ADMIN_PASSWORD?.trim();
  return Boolean(password && password.length >= 16 && sessionSecret());
}
