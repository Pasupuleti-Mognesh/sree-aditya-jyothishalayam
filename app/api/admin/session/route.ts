import { timingSafeEqual } from "node:crypto";
import { adminLoginIsConfigured, createAdminSessionCookie, clearAdminSessionCookie, isAdminRequest, isSameOriginRequest } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const rateWindowMs = 15 * 60 * 1000;
const maxFailedAttempts = 5;
const failedAttempts = new Map<string, { count: number; expiresAt: number }>();

function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || "unknown-client";
}

export function GET(request: Request) {
  return Response.json({ authenticated: isAdminRequest(request), loginConfigured: adminLoginIsConfigured() });
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return Response.json({ error: "Sign-in request rejected." }, { status: 403 });
  if (!adminLoginIsConfigured()) return Response.json({ error: "Hosted admin sign-in is not configured yet." }, { status: 503 });
  if (Number(request.headers.get("content-length") || 0) > 2048) return Response.json({ error: "Sign-in request is too large." }, { status: 413 });

  const key = clientKey(request);
  const now = Date.now();
  const current = failedAttempts.get(key);
  const attempts = current && current.expiresAt > now ? current : { count: 0, expiresAt: now + rateWindowMs };
  if (attempts.count >= maxFailedAttempts) return Response.json({ error: "Too many sign-in attempts. Wait 15 minutes and try again." }, { status: 429 });

  try {
    const body = await request.json() as { password?: unknown };
    const expectedPassword = process.env.ADMIN_PASSWORD?.trim() || "";
    const submittedPassword = typeof body.password === "string" ? body.password.trim() : "";
    const expectedBytes = Buffer.from(expectedPassword);
    const submittedBytes = Buffer.from(submittedPassword);
    const matches = expectedBytes.length === submittedBytes.length && timingSafeEqual(expectedBytes, submittedBytes);

    if (!matches) {
      failedAttempts.set(key, { count: attempts.count + 1, expiresAt: attempts.expiresAt });
      return Response.json({ error: "That password did not match." }, { status: 401 });
    }

    failedAttempts.delete(key);
    return Response.json({ authenticated: true }, { headers: { "Set-Cookie": createAdminSessionCookie(), "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Could not sign in." }, { status: 400 });
  }
}

export function DELETE(request: Request) {
  if (!isSameOriginRequest(request)) return Response.json({ error: "Sign-out request rejected." }, { status: 403 });
  return Response.json({ authenticated: false }, { headers: { "Set-Cookie": clearAdminSessionCookie(), "Cache-Control": "no-store" } });
}
