"use client";

import { useEffect, useState, type FormEvent } from "react";

export function AdminPublisher() {
  const [cloudStatus, setCloudStatus] = useState("Checking local Cloudinary settings…");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/admin/cloudinary-signature", { method: "GET" }).then(async response => {
      const result = await response.json();
      setCloudStatus(response.ok && result.configured ? `Connected to Cloudinary cloud “${result.cloudName}”.` : "Cloudinary setup is needed for photo and video uploads. Text posts are available now.");
    }).catch(() => setCloudStatus("Cloudinary setup is needed for photo and video uploads. Text posts are available now."));
  }, []);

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
        if (!signedResponse.ok) throw new Error(signed.error || "Cloudinary is not configured on this computer yet.");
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
      setMessage(`${kind === "text" ? "Text post" : "Post with media"} published. GitHub Pages is rebuilding now.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The post could not be published.");
    } finally { setBusy(false); }
  }

  return <div className="admin-publisher-stack">
    <section className="public-card"><h2>Cloudinary media storage</h2>
      <p>{cloudStatus}</p>
      <p>The cloud name, API key and API secret are configured in `.env.local` on this computer. The API secret stays on the local server and is never sent to the browser.</p>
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
  </div>;
}
