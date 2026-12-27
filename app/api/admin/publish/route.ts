import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { getCloudinaryConfiguration, isLocalAdminRequest } from "@/lib/admin-local";
import type { PublishedUpdate } from "@/data/published-updates";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const executeFile = promisify(execFile);
let publishing = false;

export async function POST(request: Request) {
  if (!isLocalAdminRequest(request)) return Response.json({ error: "Open the admin desk on localhost." }, { status: 403 });
  if (publishing) return Response.json({ error: "A post is already publishing. Please wait for it to finish." }, { status: 409 });
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > 12000) return Response.json({ error: "The post text is too large." }, { status: 413 });

  try {
    const body = await request.json() as Record<string, unknown>;
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const description = typeof body.description === "string" ? body.description.trim() : "";
    const kind = body.kind;
    const media = typeof body.mediaUrl === "string" ? body.mediaUrl.trim() : "";
    if (!title || title.length > 120 || description.length > 4000) return Response.json({ error: "Add a title of up to 120 characters and text of up to 4,000 characters." }, { status: 400 });
    if (kind !== "text" && kind !== "image" && kind !== "video") return Response.json({ error: "Choose text, a photo or a video." }, { status: 400 });
    if (kind === "text" && !description) return Response.json({ error: "A text post needs some content." }, { status: 400 });
    if (kind !== "text") {
      const configuration = getCloudinaryConfiguration();
      if (!configuration || !media.startsWith(`https://res.cloudinary.com/${configuration.cloudName}/`)) return Response.json({ error: "Upload media to the configured Cloudinary account before publishing." }, { status: 400 });
      if (!media.includes(`/${kind}/upload/`)) return Response.json({ error: "The Cloudinary media type does not match this post." }, { status: 400 });
    }

    const createdAt = new Date();
    const post: PublishedUpdate = {
      id: randomUUID(),
      title,
      description,
      date: new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric" }).format(createdAt),
      createdAt: createdAt.toISOString(),
      kind,
      ...(media ? { media } : {}),
    };
    const manifestPath = path.join(process.cwd(), "data", "published-updates.json");
    let existing: PublishedUpdate[];
    try {
      const parsed: unknown = JSON.parse(await readFile(manifestPath, "utf8"));
      if (!Array.isArray(parsed)) throw new Error("The published post data is not a list.");
      existing = parsed as PublishedUpdate[];
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") existing = [];
      else throw new Error("Could not safely read the existing post list.");
    }

    publishing = true;
    await writeFile(manifestPath, `${JSON.stringify([post, ...existing], null, 2)}\n`, "utf8");
    const repositoryRoot = process.cwd();
    try {
      const root = (await executeFile("git", ["rev-parse", "--show-toplevel"], { cwd: repositoryRoot })).stdout.trim();
      const branch = (await executeFile("git", ["branch", "--show-current"], { cwd: repositoryRoot })).stdout.trim();
      const remote = (await executeFile("git", ["remote", "get-url", "origin"], { cwd: repositoryRoot })).stdout.trim();
      const normalizedRoot = root.replaceAll("\\", "/").replace(/\/$/, "").toLowerCase();
      const normalizedRepository = repositoryRoot.replaceAll("\\", "/").replace(/\/$/, "").toLowerCase();
      if (normalizedRoot !== normalizedRepository || branch !== "main" || !remote.endsWith("/Pasupuleti-Mognesh/sree-aditya-jyothishalayam.git")) throw new Error("This local project is not connected to the expected GitHub Pages repository on main.");
      const safeTitle = title.replace(/[\r\n]+/g, " ").slice(0, 100);
      await executeFile("git", ["add", "--", "data/published-updates.json"], { cwd: repositoryRoot });
      await executeFile("git", ["commit", "--only", "-m", `Publish website update: ${safeTitle}`, "--", "data/published-updates.json"], { cwd: repositoryRoot, timeout: 30000 });
      await executeFile("git", ["push", "origin", "main"], { cwd: repositoryRoot, timeout: 60000 });
      return Response.json({ published: true, post: { id: post.id, title: post.title }, message: "Post committed and pushed. GitHub Pages is rebuilding." }, { status: 201 });
    } catch {
      return Response.json({ publishedLocally: true, post: { id: post.id, title: post.title }, error: "The post was saved in this project, but GitHub did not accept the push. It will be public after `git push origin main` succeeds." }, { status: 502 });
    }
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Could not publish this post." }, { status: 400 });
  } finally {
    publishing = false;
  }
}
