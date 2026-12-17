import { createHmac, timingSafeEqual } from "node:crypto";
import { sharePrefix, validPreviewKey } from "./html-preview";

export const shareFolder = "html-shares";

// A new private marker has a new object ID, even for the same HTML file.
// Sign both IDs so re-sharing never brings a revoked URL back to life.
export function shareToken(key: string, markerId: string, secret: string) {
  if (!validPreviewKey(key) || !markerId || !secret) throw new Error("Invalid HTML share");
  const signature = createHmac("sha256", secret)
    .update(`html-share:v1:${key}:${markerId}`).digest("base64url");
  return key.slice(0, 32) + "." + signature;
}

export function matchesShare(token: string, key: string, markerId: string | null, secret: string) {
  const prefix = sharePrefix(token);
  if (!prefix || !markerId || !key.startsWith(prefix) || !validPreviewKey(key)) return false;
  return timingSafeEqual(Buffer.from(token), Buffer.from(shareToken(key, markerId, secret)));
}
