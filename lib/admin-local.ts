export type CloudinaryConfiguration = {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
};

export function isLocalAdminRequest(request: Request): boolean {
  const url = new URL(request.url);
  if (process.env.NODE_ENV !== "development" || !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) return false;

  const origin = request.headers.get("origin");
  return !origin || origin === url.origin;
}

export function getCloudinaryConfiguration(): CloudinaryConfiguration | null {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
  if (!cloudName || !/^[a-zA-Z0-9_-]+$/.test(cloudName) || !apiKey || !/^\d+$/.test(apiKey) || !apiSecret) return null;
  return { cloudName, apiKey, apiSecret };
}
