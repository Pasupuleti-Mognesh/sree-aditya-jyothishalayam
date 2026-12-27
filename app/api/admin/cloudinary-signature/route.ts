import { createHash } from "node:crypto";
import { getCloudinaryConfiguration, isLocalAdminRequest } from "@/lib/admin-local";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const folder = "sree-aditya-jyothishalayam/recent-updates";

export async function GET(request: Request) {
  if (!isLocalAdminRequest(request)) return Response.json({ error: "Open the owner publishing desk on this computer." }, { status: 403 });
  const configuration = getCloudinaryConfiguration();
  return Response.json({ configured: Boolean(configuration), cloudName: configuration?.cloudName });
}

export async function POST(request: Request) {
  if (!isLocalAdminRequest(request)) return Response.json({ error: "Open the owner publishing desk on this computer." }, { status: 403 });
  const configuration = getCloudinaryConfiguration();
  if (!configuration) return Response.json({ error: "Cloudinary is not configured. Add its cloud name, API key and API secret to .env.local, then restart the local website." }, { status: 503 });

  try {
    const body = await request.json() as { kind?: unknown };
    if (body.kind !== "image" && body.kind !== "video") return Response.json({ error: "Choose a photo or video upload." }, { status: 400 });

    const timestamp = Math.floor(Date.now() / 1000);
    const allowedFormats = body.kind === "image" ? "jpg,png,webp" : "mp4,webm";
    const parameters = `allowed_formats=${allowedFormats}&folder=${folder}&timestamp=${timestamp}`;
    const signature = createHash("sha1").update(`${parameters}${configuration.apiSecret}`).digest("hex");

    return Response.json({ cloudName: configuration.cloudName, apiKey: configuration.apiKey, timestamp, folder, allowedFormats, signature });
  } catch {
    return Response.json({ error: "Could not prepare the Cloudinary upload." }, { status: 400 });
  }
}
