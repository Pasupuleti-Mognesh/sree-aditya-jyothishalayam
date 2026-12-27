import entries from "@/data/published-updates.json";

export type PublishedUpdate = {
  id: string;
  title: string;
  description: string;
  date: string;
  createdAt: string;
  kind: "text" | "image" | "video";
  media?: string;
};

export function isPublishedUpdate(entry: unknown): entry is PublishedUpdate {
  if (!entry || typeof entry !== "object" || Array.isArray(entry)) return false;
  const record = entry as Record<string, unknown>;
  return typeof record.id === "string" && typeof record.title === "string" &&
    typeof record.description === "string" && typeof record.date === "string" &&
    typeof record.createdAt === "string" &&
    (record.kind === "text" || record.kind === "image" || record.kind === "video") &&
    (record.media === undefined || typeof record.media === "string");
}

if (!Array.isArray(entries) || !entries.every(isPublishedUpdate)) {
  throw new Error("The published updates file contains an invalid post.");
}

export const publishedUpdates: PublishedUpdate[] = entries as unknown as PublishedUpdate[];
