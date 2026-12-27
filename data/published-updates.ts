// Add photos or videos to public/updates, then add an entry here and publish.
export const publishedUpdates: {
  id: string;
  title: string;
  description: string;
  date: string;
  kind: "image" | "video";
  media: string;
}[] = [];
