import { listRecentUpdates, saveRecentUpdate } from "@/lib/recent-updates";
import { isLocalAdminRequest } from "@/lib/admin-local";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!isLocalAdminRequest(request)) return Response.json({ error: "Local draft updates are only available in development on this computer." }, { status: 403 });
  return Response.json(await listRecentUpdates());
}

export async function POST(request: Request) {
  if (!isLocalAdminRequest(request)) return Response.json({ error: "The local editor is available in development on localhost only." }, { status: 403 });
  try {
    const form = await request.formData();
    const title = form.get("title");
    const description = form.get("description");
    const file = form.get("media");
    if (typeof title !== "string" || typeof description !== "string" || !(file instanceof File)) {
      return Response.json({ error: "Add a title and a media file." }, { status: 400 });
    }
    return Response.json(await saveRecentUpdate(title, description, file), { status: 201 });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Could not publish the update." }, { status: 400 });
  }
}
