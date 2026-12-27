import { listRecentUpdates, saveRecentUpdate } from "@/lib/recent-updates";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json(await listRecentUpdates());
}

export async function POST(request: Request) {
  const hostname = new URL(request.url).hostname;
  if (process.env.NODE_ENV !== "development" || !["localhost", "127.0.0.1", "[::1]"].includes(hostname)) {
    return Response.json({ error: "The local editor is available in development on localhost only." }, { status: 403 });
  }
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
