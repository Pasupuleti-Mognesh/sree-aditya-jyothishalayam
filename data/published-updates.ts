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

export const publishedUpdates: PublishedUpdate[] = entries;
