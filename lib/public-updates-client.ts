import { isPublishedUpdate, type PublishedUpdate } from "@/data/published-updates";

const publishedUpdatesUrl = "https://raw.githubusercontent.com/Pasupuleti-Mognesh/sree-aditya-jyothishalayam/main/data/published-updates.json";

export async function fetchPublicUpdates(signal?: AbortSignal): Promise<PublishedUpdate[]> {
  const url = new URL(publishedUpdatesUrl);
  url.searchParams.set("_", Date.now().toString());

  const response = await fetch(url, { cache: "no-store", signal });
  if (!response.ok) throw new Error("Could not load recent updates.");

  const entries: unknown = await response.json();
  if (!Array.isArray(entries) || !entries.every(isPublishedUpdate)) {
    throw new Error("Recent updates are invalid.");
  }

  return entries;
}
