import { randomUUID } from "node:crypto";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";

export type RecentUpdate = {
  id: string;
  title: string;
  description: string;
  createdAt: string;
  kind: "image" | "video";
  mediaUrl: string;
};

const root = path.join(process.cwd(), ".local-content", "updates");
const formats: Record<string, { extension: string; kind: RecentUpdate["kind"] }> = {
  "image/jpeg": { extension: "jpg", kind: "image" },
  "image/png": { extension: "png", kind: "image" },
  "image/webp": { extension: "webp", kind: "image" },
  "video/mp4": { extension: "mp4", kind: "video" },
  "video/webm": { extension: "webm", kind: "video" },
};

export async function listRecentUpdates(): Promise<RecentUpdate[]> {
  let files: string[];
  try { files = await readdir(root); } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
  const posts = await Promise.all(files.filter(file => file.endsWith(".json")).map(async file => {
    try { return JSON.parse(await readFile(path.join(root, file), "utf8")) as RecentUpdate; }
    catch { return null; }
  }));
  return posts.filter((post): post is RecentUpdate => Boolean(post?.id && post.title && post.mediaUrl))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function saveRecentUpdate(title: string, description: string, file: File): Promise<RecentUpdate> {
  const format = formats[file.type];
  if (!format || file.size === 0 || file.size > 50 * 1024 * 1024) throw new Error("Choose a supported image or video under 50 MB.");
  if (!title.trim() || title.length > 120 || description.length > 2000) throw new Error("Enter a title up to 120 characters and a description up to 2,000 characters.");
  const id = randomUUID();
  const filename = `${id}.${format.extension}`;
  const post: RecentUpdate = { id, title: title.trim(), description: description.trim(), createdAt: new Date().toISOString(), kind: format.kind, mediaUrl: `/api/recent-updates/media/${filename}` };
  await mkdir(root, { recursive: true });
  await writeFile(path.join(root, filename), new Uint8Array(await file.arrayBuffer()));
  await writeFile(path.join(root, `${id}.json`), JSON.stringify(post, null, 2));
  return post;
}

export async function readUpdateMedia(filename: string) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|mp4|webm)$/.test(filename)) return null;
  const extension = filename.split(".").pop();
  const types: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", mp4: "video/mp4", webm: "video/webm" };
  try { return { bytes: await readFile(path.join(root, filename)), type: types[extension!] }; }
  catch { return null; }
}
