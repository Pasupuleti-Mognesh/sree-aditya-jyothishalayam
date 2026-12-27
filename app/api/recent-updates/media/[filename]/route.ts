import { readUpdateMedia } from "@/lib/recent-updates";
import { isLocalAdminRequest } from "@/lib/admin-local";

export const runtime = "nodejs";

export async function GET(request: Request, { params }: { params: Promise<{ filename: string }> }) {
  if (!isLocalAdminRequest(request)) return new Response(null, { status: 403 });
  const media = await readUpdateMedia((await params).filename);
  if (!media) return new Response(null, { status: 404 });
  const headers = { "Content-Type": media.type, "Accept-Ranges": "bytes" };
  const range = request.headers.get("range")?.match(/^bytes=(\d+)-(\d*)$/);
  if (range) {
    const start = Number(range[1]);
    const end = range[2] ? Math.min(Number(range[2]), media.bytes.length - 1) : media.bytes.length - 1;
    if (start > end || start >= media.bytes.length) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${media.bytes.length}` } });
    return new Response(new Uint8Array(media.bytes.subarray(start, end + 1)), { status: 206, headers: { ...headers, "Content-Range": `bytes ${start}-${end}/${media.bytes.length}`, "Content-Length": String(end - start + 1) } });
  }
  return new Response(new Uint8Array(media.bytes), { headers });
}
