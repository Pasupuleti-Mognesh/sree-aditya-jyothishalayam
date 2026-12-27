"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";

type AdminSessionResponse = { authenticated?: boolean; loginConfigured?: boolean; error?: string };
type AdminPost = { id: string; title: string; description: string; date: string; createdAt: string; kind: "text" | "image" | "video"; media?: string };

function isAdminPost(value: unknown): value is AdminPost {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const post = value as Record<string, unknown>;
  return typeof post.id === "string" && typeof post.title === "string" && typeof post.description === "string" &&
    typeof post.date === "string" && typeof post.createdAt === "string" &&
    (post.kind === "text" || post.kind === "image" || post.kind === "video") &&
    (post.media === undefined || typeof post.media === "string");
}

export function AdminPublisher() {
  const [authState, setAuthState] = useState<"checking" | "anonymous" | "authenticated">("checking");
  const [loginConfigured, setLoginConfigured] = useState(false);
  const [password, setPassword] = useState("");
  const [loginMessage, setLoginMessage] = useState("");
  const [cloudStatus, setCloudStatus] = useState("Checking Cloudinary server settings…");
  const [message, setMessage] = useState("");
  const [posts, setPosts] = useState<AdminPost[]>([]);
  const [postListMessage, setPostListMessage] = useState("Loading published posts…");
  const [deletingId, setDeletingId] = useState("");
  const [busy, setBusy] = useState(false);

  const loadPosts = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/publish", { cache: "no-store" });
      const result = await response.json() as { posts?: unknown; error?: string };
      if (!response.ok || !Array.isArray(result.posts) || !result.posts.every(isAdminPost)) {
        throw new Error(result.error || "Could not load the published posts.");
      }
      setPosts(result.posts);
      setPostListMessage("");
    } catch (error) {
      setPostListMessage(error instanceof Error ? error.message : "Could not load the published posts.");
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/session", { cache: "no-store" }).then(async response => {
      const result = await response.json() as AdminSessionResponse;
      if (cancelled) return;
      setLoginConfigured(Boolean(result.loginConfigured));
      setAuthState(result.authenticated ? "authenticated" : "anonymous");
      if (result.authenticated) void loadPosts();
    }).catch(() => {
      if (!cancelled) {
        setAuthState("anonymous");
        setLoginMessage("Could not check the admin session. Refresh this page and try again.");
      }
    });
    return () => { cancelled = true; };
  }, [loadPosts]);

  useEffect(() => {
    if (authState !== "authenticated") return;
    let cancelled = false;
    fetch("/api/admin/cloudinary-signature", { method: "GET", cache: "no-store" }).then(async response => {
      const result = await response.json() as { configured?: boolean; cloudName?: string };
      if (!cancelled) setCloudStatus(response.ok && result.configured ? `Connected to Cloudinary cloud “${result.cloudName}”.` : "Cloudinary setup is needed for photo and video uploads. Text posts are available now.");
    }).catch(() => {
      if (!cancelled) setCloudStatus("Cloudinary setup is needed for photo and video uploads. Text posts are available now.");
    });
    return () => { cancelled = true; };
  }, [authState]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setLoginMessage("");
    try {
      const response = await fetch("/api/admin/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const result = await response.json() as AdminSessionResponse;
      if (!response.ok) throw new Error(result.error || "Could not sign in.");
      setPassword("");
      setAuthState("authenticated");
      void loadPosts();
    } catch (error) {
      setLoginMessage(error instanceof Error ? error.message : "Could not sign in.");
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    await fetch("/api/admin/session", { method: "DELETE" }).catch(() => undefined);
    setAuthState("anonymous");
    setLoginMessage("Signed out.");
  }

  async function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const form = event.currentTarget;
      const values = new FormData(form);
      const title = String(values.get("title") || "").trim();
      const description = String(values.get("description") || "").trim();
      const media = values.get("media");
      const hasMedia = media instanceof File && media.size > 0;
      if (!title) throw new Error("Add a title for the post.");
      if (!hasMedia && !description) throw new Error("Add text or choose a photo or video.");

      let mediaUrl: string | undefined;
      let kind: "text" | "image" | "video" = "text";
      if (hasMedia && media instanceof File) {
        kind = media.type.startsWith("video/") ? "video" : "image";
        const supportedTypes = kind === "image" ? ["image/jpeg", "image/png", "image/webp"] : ["video/mp4", "video/webm"];
        if (!supportedTypes.includes(media.type)) throw new Error("Choose a JPG, PNG or WebP photo, or an MP4 or WebM video.");
        const limit = kind === "image" ? 10 * 1024 * 1024 : 100 * 1024 * 1024;
        if (media.size > limit) throw new Error(`This Cloudinary free-plan ${kind} limit is ${kind === "image" ? "10 MB" : "100 MB"}.`);
        const signedResponse = await fetch("/api/admin/cloudinary-signature", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind }) });
        const signed = await signedResponse.json();
        if (!signedResponse.ok) throw new Error(signed.error || "Cloudinary is not configured on the publishing server yet.");
        const upload = new FormData();
        upload.append("file", media);
        upload.append("api_key", signed.apiKey);
        upload.append("timestamp", String(signed.timestamp));
        upload.append("folder", signed.folder);
        upload.append("allowed_formats", signed.allowedFormats);
        upload.append("signature", signed.signature);
        const uploadedResponse = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(signed.cloudName)}/${kind}/upload`, { method: "POST", body: upload });
        const uploaded = await uploadedResponse.json();
        if (!uploadedResponse.ok || typeof uploaded.secure_url !== "string") throw new Error(uploaded.error?.message || "Cloudinary upload failed.");
        mediaUrl = uploaded.secure_url;
      }

      const response = await fetch("/api/admin/publish", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title, description, kind, mediaUrl }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "The post could not be published.");
      form.reset();
      await loadPosts();
      setMessage(`${kind === "text" ? "Text post" : "Post with media"} published. GitHub Pages is rebuilding now.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The post could not be published.");
    } finally {
      setBusy(false);
    }
  }

  async function deletePost(post: AdminPost) {
    const confirmed = window.confirm(`Delete “${post.title}” from the public website? If it has Cloudinary media, that original file will also be permanently deleted.`);
    if (!confirmed) return;

    setDeletingId(post.id);
    setMessage("");
    try {
      const response = await fetch("/api/admin/publish", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: post.id }),
      });
      const result = await response.json() as { error?: string; message?: string };
      if (!response.ok) throw new Error(result.error || "The post could not be deleted.");
      await loadPosts();
      setMessage(result.message || "Post deleted.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The post could not be deleted.");
    } finally {
      setDeletingId("");
    }
  }

  if (authState === "checking") return <p className="public-card" role="status">Checking admin access…</p>;

  if (authState === "anonymous") return <form className="public-card admin-publisher-form" onSubmit={signIn}>
    <h2>Admin sign in</h2>
    <p>Use the private owner password to manage Recent Updates.</p>
    {loginConfigured ? <label>Admin password<input type="password" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} required /></label> : <p>Hosted admin sign-in has not been configured yet.</p>}
    <button className="public-button" type="submit" disabled={busy || !loginConfigured}>{busy ? "Signing in…" : "Sign in"}</button>
    <p aria-live="polite" role="status">{loginMessage}</p>
  </form>;

  return <div className="admin-publisher-stack">
    <section className="public-card"><div className="admin-publisher-toolbar"><h2>Cloudinary media storage</h2><button className="admin-sign-out" type="button" onClick={signOut}>Sign out</button></div>
      <p>{cloudStatus}</p>
      <p>Cloudinary credentials are held by the publishing server. The API secret is never sent to the browser.</p>
      <p>Media uploads are limited to 10 MB for images and 100 MB for videos on Cloudinary Free.</p>
    </section>
    <form className="public-card admin-publisher-form" onSubmit={publish}>
      <h2>Create a recent post</h2>
      <label>Post title<input name="title" required maxLength={120} placeholder="Award, event or announcement" /></label>
      <label>Text content<textarea name="description" maxLength={4000} rows={5} placeholder="Write an update, or add context for a photo or video." /></label>
      <label>Photo or video, optional<input name="media" type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" /></label>
      <p>Text posts need no Cloudinary upload. Photos and videos are uploaded to the configured Cloudinary account.</p>
      <button className="public-button" type="submit" disabled={busy}>{busy ? "Publishing…" : "Publish to website"}</button>
      <p aria-live="polite" role="status">{message}</p>
    </form>
    <section className="public-card admin-post-manager">
      <div className="admin-publisher-toolbar"><h2>Manage published posts</h2><button className="admin-sign-out" type="button" disabled={Boolean(deletingId)} onClick={() => void loadPosts()}>Refresh</button></div>
      <p>Deleting a photo or video also permanently deletes its original from Cloudinary. CDN copies can take a few minutes to clear.</p>
      {posts.length === 0 ? <p aria-live="polite" role="status">{postListMessage || "No published posts yet."}</p> : <div className="admin-post-list">{posts.map(post => <article className="admin-post-row" key={post.id}>
        <div><div className="admin-post-meta"><span>{post.kind === "image" ? "Photo" : post.kind === "video" ? "Video" : "Text"}</span><time dateTime={post.createdAt}>{post.date}</time></div><h3>{post.title}</h3>{post.description && <p>{post.description}</p>}{post.media && <a href={post.media} rel="noreferrer" target="_blank">Open {post.kind === "video" ? "video" : "photo"} ↗</a>}</div>
        <button className="admin-delete-post" type="button" disabled={Boolean(deletingId)} onClick={() => void deletePost(post)}>{deletingId === post.id ? "Deleting…" : "Delete post"}</button>
      </article>)}</div>}
      {posts.length > 0 && postListMessage && <p aria-live="polite" role="status">{postListMessage}</p>}
    </section>
  </div>;
}
