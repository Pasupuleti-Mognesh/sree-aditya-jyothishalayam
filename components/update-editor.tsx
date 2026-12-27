"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export function UpdateEditor() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/recent-updates", { method: "POST", body: new FormData(form) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not publish the update.");
      form.reset();
      setMessage("Your update has been published.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not publish the update.");
    } finally { setBusy(false); }
  }

  return <form className="update-editor public-card" onSubmit={publish}>
    <h2>Publish an update</h2>
    <label>Title<input name="title" required maxLength={120} placeholder="Event or announcement title" /></label>
    <label>Description<textarea name="description" maxLength={2000} rows={4} placeholder="Write a short update" /></label>
    <label>Photo or video<input name="media" type="file" required accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" /></label>
    <p>JPEG, PNG, WebP, MP4 or WebM, up to 50 MB.</p>
    <button className="public-button" type="submit" disabled={busy}>{busy ? "Publishing…" : "Publish update"}</button>
    <p role="status" aria-live="polite">{message}</p>
  </form>;
}
