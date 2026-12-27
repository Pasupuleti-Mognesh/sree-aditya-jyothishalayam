import { execFile } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { getCloudinaryConfiguration, type CloudinaryConfiguration } from "@/lib/admin-local";
import { isAdminRequest } from "@/lib/admin-auth";
import { isPublishedUpdate, type PublishedUpdate } from "@/data/published-updates";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const executeFile = promisify(execFile);
let publishing = false;

type GitHubPostsSnapshot = {
  fileUrl: string;
  headers: Record<string, string>;
  sha: string;
  posts: PublishedUpdate[];
};

class GitHubPostsConflictError extends Error {}

async function readLocalPosts(): Promise<PublishedUpdate[]> {
  const manifestPath = path.join(process.cwd(), "data", "published-updates.json");
  try {
    const parsed: unknown = JSON.parse(await readFile(manifestPath, "utf8"));
    if (!Array.isArray(parsed) || !parsed.every(isPublishedUpdate)) throw new Error("The published post data is not a valid list.");
    return parsed;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw new Error("Could not safely read the existing post list.");
  }
}

async function readGitHubPosts(): Promise<GitHubPostsSnapshot> {
  const token = process.env.GITHUB_CONTENTS_TOKEN?.trim();
  const repository = process.env.GITHUB_REPOSITORY?.trim() || "Pasupuleti-Mognesh/sree-aditya-jyothishalayam";
  if (!token) throw new Error("The hosted admin is missing its GitHub contents token.");
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repository)) throw new Error("The hosted admin repository setting is invalid.");

  const fileUrl = `https://api.github.com/repos/${repository}/contents/data/published-updates.json`;
  const headers = {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${token}`,
    "X-GitHub-Api-Version": "2022-11-28",
  };
  const response = await fetch(`${fileUrl}?ref=main`, { headers, cache: "no-store" });
  if (!response.ok) throw new Error("The hosted admin could not read the current published posts from GitHub.");
  const currentFile = await response.json() as { sha?: unknown; content?: unknown };
  if (typeof currentFile.sha !== "string" || typeof currentFile.content !== "string") throw new Error("The GitHub post file response was incomplete.");

  let parsed: unknown;
  try {
    parsed = JSON.parse(Buffer.from(currentFile.content.replace(/\s/g, ""), "base64").toString("utf8"));
  } catch {
    throw new Error("The current GitHub post file could not be read safely.");
  }
  if (!Array.isArray(parsed) || !parsed.every(isPublishedUpdate)) throw new Error("The current GitHub post file contains invalid entries.");

  return { fileUrl, headers, sha: currentFile.sha, posts: parsed };
}

async function writeGitHubPosts(snapshot: GitHubPostsSnapshot, posts: PublishedUpdate[], message: string): Promise<void> {
  const content = Buffer.from(`${JSON.stringify(posts, null, 2)}\n`, "utf8").toString("base64");
  let response: Response;
  try {
    response = await fetch(snapshot.fileUrl, {
      method: "PUT",
      headers: { ...snapshot.headers, "Content-Type": "application/json" },
      body: JSON.stringify({ message, content, sha: snapshot.sha, branch: "main" }),
      cache: "no-store",
    });
  } catch {
    throw new Error("The admin server could not reach GitHub to update the post list.");
  }

  if (response.status === 409) throw new GitHubPostsConflictError("GitHub changed the post list during this update.");
  if (!response.ok) {
    if (response.status === 401) throw new Error("GitHub rejected the hosted contents token (401). Replace GITHUB_CONTENTS_TOKEN in Render with a valid token for this repository.");
    if (response.status === 403) throw new Error("GitHub denied the post-list update (403). The Render GITHUB_CONTENTS_TOKEN needs Contents: Read and write access to this repository.");
    if (response.status === 404) throw new Error("GitHub could not find the repository or post file (404). Check GITHUB_REPOSITORY and the token's repository access in Render.");
    throw new Error(`GitHub rejected the post-list update (${response.status}). Check the hosted token and repository permissions.`);
  }
}

async function removeGitHubPost(snapshot: GitHubPostsSnapshot, postId: string, title: string): Promise<void> {
  const message = `Delete website update: ${title}`;
  const remainingPosts = snapshot.posts.filter(item => item.id !== postId);
  try {
    await writeGitHubPosts(snapshot, remainingPosts, message);
    return;
  } catch (error) {
    if (!(error instanceof GitHubPostsConflictError)) throw error;
  }

  // Another publishing action may have changed the manifest after it was read.
  // Re-read once and apply the deletion to the newest version so the post is not lost.
  const latest = await readGitHubPosts();
  if (!latest.posts.some(item => item.id === postId)) return;
  try {
    await writeGitHubPosts(latest, latest.posts.filter(item => item.id !== postId), message);
  } catch (error) {
    if (error instanceof GitHubPostsConflictError) {
      throw new Error("GitHub post data changed again during deletion. Refresh the list and retry; the Cloudinary file is already deleted.");
    }
    throw error;
  }
}

function cloudinaryAssetFromUrl(media: string, kind: PublishedUpdate["kind"], cloudName: string): { publicId: string; resourceType: "image" | "video" } {
  let url: URL;
  let parts: string[];
  try {
    url = new URL(media);
    parts = url.pathname.split("/").filter(Boolean).map(part => decodeURIComponent(part));
  } catch {
    throw new Error("This post does not have a valid Cloudinary media URL.");
  }

  const resourceType = kind === "video" ? "video" : kind === "image" ? "image" : null;
  if (url.protocol !== "https:" || url.hostname !== "res.cloudinary.com" || parts[0] !== cloudName || parts[1] !== resourceType || parts[2] !== "upload") {
    throw new Error("This post is not stored in the connected Cloudinary account, so its media was left untouched.");
  }

  const deliveryParts = parts.slice(3);
  const versionIndex = deliveryParts.findIndex(part => /^v\d+$/.test(part));
  const assetParts = versionIndex >= 0 ? deliveryParts.slice(versionIndex + 1) : [];
  const fileName = assetParts.at(-1) || "";
  const allowedExtension = kind === "image" ? /\.(?:jpe?g|png|webp)$/i : /\.(?:mp4|webm)$/i;
  if (!allowedExtension.test(fileName)) throw new Error("The Cloudinary media URL could not be matched to a managed upload.");

  assetParts[assetParts.length - 1] = fileName.replace(/\.[^.]+$/, "");
  const publicId = assetParts.join("/");
  const expectedFolder = "sree-aditya-jyothishalayam/recent-updates/";
  if (!publicId.startsWith(expectedFolder) || publicId.includes("..")) throw new Error("The media is outside the website uploads folder, so it was left untouched.");
  return { publicId, resourceType };
}

async function deleteCloudinaryAsset(media: string, kind: PublishedUpdate["kind"], configuration: CloudinaryConfiguration): Promise<void> {
  const asset = cloudinaryAssetFromUrl(media, kind, configuration.cloudName);
  const timestamp = Math.floor(Date.now() / 1000);
  const parameters = `invalidate=true&public_id=${asset.publicId}&timestamp=${timestamp}`;
  const signature = createHash("sha1").update(`${parameters}${configuration.apiSecret}`).digest("hex");
  const form = new FormData();
  form.set("public_id", asset.publicId);
  form.set("timestamp", String(timestamp));
  form.set("api_key", configuration.apiKey);
  form.set("invalidate", "true");
  form.set("signature", signature);

  let response: Response;
  try {
    response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(configuration.cloudName)}/${asset.resourceType}/destroy`, {
      method: "POST",
      body: form,
      signal: AbortSignal.timeout(20000),
    });
  } catch {
    throw new Error("Cloudinary could not be reached. The post was kept; try again when the connection is available.");
  }
  if (!response.ok) throw new Error("Cloudinary did not confirm media deletion, so the post was kept.");
  const result = await response.json() as { result?: unknown };
  if (result.result !== "ok" && result.result !== "not found") throw new Error("Cloudinary did not confirm media deletion, so the post was kept.");
}

export async function GET(request: Request) {
  if (!isAdminRequest(request)) return Response.json({ error: "Sign in to the owner publishing desk." }, { status: 403 });
  try {
    const posts = process.env.NODE_ENV === "production" ? (await readGitHubPosts()).posts : await readLocalPosts();
    return Response.json({ posts }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Could not load the published post list." }, { status: 502 });
  }
}

export async function DELETE(request: Request) {
  if (!isAdminRequest(request)) return Response.json({ error: "Sign in to the owner publishing desk." }, { status: 403 });
  if (publishing) return Response.json({ error: "A post is already being changed. Please wait for it to finish." }, { status: 409 });
  if (Number(request.headers.get("content-length") || 0) > 2048) return Response.json({ error: "The delete request is too large." }, { status: 413 });

  let id: string;
  try {
    const body = await request.json() as { id?: unknown };
    id = typeof body.id === "string" ? body.id : "";
  } catch {
    return Response.json({ error: "Choose a post to delete." }, { status: 400 });
  }
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    return Response.json({ error: "Choose a valid post." }, { status: 400 });
  }

  publishing = true;
  let cloudinaryMediaDeleted = false;
  try {
    const snapshot = process.env.NODE_ENV === "production" ? await readGitHubPosts() : null;
    const existing = snapshot?.posts ?? await readLocalPosts();
    const post = existing.find(item => item.id === id);
    if (!post) return Response.json({ error: "That post is no longer in the published list. Refresh and try again." }, { status: 404 });

    if (post.media) {
      const configuration = getCloudinaryConfiguration();
      if (!configuration) return Response.json({ error: "Cloudinary is not configured on this server, so the post was kept." }, { status: 503 });
      await deleteCloudinaryAsset(post.media, post.kind, configuration);
      cloudinaryMediaDeleted = true;
    }

    const posts = existing.filter(item => item.id !== id);
    const safeTitle = post.title.replace(/[\r\n]+/g, " ").slice(0, 100);
    if (snapshot) {
      await removeGitHubPost(snapshot, id, safeTitle);
    } else {
      const manifestPath = path.join(process.cwd(), "data", "published-updates.json");
      await writeFile(manifestPath, `${JSON.stringify(posts, null, 2)}\n`, "utf8");
      const repositoryRoot = process.cwd();
      const root = (await executeFile("git", ["rev-parse", "--show-toplevel"], { cwd: repositoryRoot })).stdout.trim();
      const branch = (await executeFile("git", ["branch", "--show-current"], { cwd: repositoryRoot })).stdout.trim();
      const remote = (await executeFile("git", ["remote", "get-url", "origin"], { cwd: repositoryRoot })).stdout.trim();
      const normalizedRoot = root.replaceAll("\\", "/").replace(/\/$/, "").toLowerCase();
      const normalizedRepository = repositoryRoot.replaceAll("\\", "/").replace(/\/$/, "").toLowerCase();
      if (normalizedRoot !== normalizedRepository || branch !== "main" || !remote.endsWith("/Pasupuleti-Mognesh/sree-aditya-jyothishalayam.git")) throw new Error("This local project is not connected to the expected GitHub Pages repository on main.");
      await executeFile("git", ["add", "--", "data/published-updates.json"], { cwd: repositoryRoot });
      await executeFile("git", ["commit", "--only", "-m", `Delete website update: ${safeTitle}`, "--", "data/published-updates.json"], { cwd: repositoryRoot, timeout: 30000 });
      await executeFile("git", ["push", "origin", "main"], { cwd: repositoryRoot, timeout: 60000 });
    }

    return Response.json({
      deleted: true,
      mediaDeleted: cloudinaryMediaDeleted,
      message: cloudinaryMediaDeleted
        ? "Post removed. Its Cloudinary media was deleted, and GitHub Pages is rebuilding. CDN cache invalidation may take a few minutes."
        : "Post removed, and GitHub Pages is rebuilding.",
    });
  } catch (error) {
    const cause = error instanceof Error ? error.message : "Could not delete the post.";
    const message = cloudinaryMediaDeleted
      ? `Cloudinary media was deleted, but the post entry remains: ${cause} Retry deletion after resolving the GitHub issue; the already-deleted media is safe to retry.`
      : cause;
    return Response.json({ error: message }, { status: 502 });
  } finally {
    publishing = false;
  }
}

export async function POST(request: Request) {
  if (!isAdminRequest(request)) return Response.json({ error: "Sign in to the owner publishing desk." }, { status: 403 });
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

    if (process.env.NODE_ENV === "production") {
      publishing = true;
      const result = await publishToGitHub(post);
      return Response.json({ published: true, post: { id: post.id, title: post.title }, message: result }, { status: 201 });
    }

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

async function publishToGitHub(post: PublishedUpdate): Promise<string> {
  const snapshot = await readGitHubPosts();
  await writeGitHubPosts(snapshot, [post, ...snapshot.posts], `Publish website update: ${post.title.replace(/[\r\n]+/g, " ").slice(0, 100)}`);
  return "Post saved to GitHub. GitHub Pages is rebuilding.";
}
