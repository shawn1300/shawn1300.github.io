import { createHmac, timingSafeEqual } from "node:crypto";
import { sharePrefix, shareStartsWithScripts, validPreviewKey } from "./html-preview";

export const shareFolder = "html-shares";

// A new private marker has a new object ID, even for the same HTML file.
// Sign both IDs so re-sharing never brings a revoked URL back to life.
export function shareToken(key: string, markerId: string, secret: string, scripts = false) {
  if (!validPreviewKey(key) || !markerId || !secret) throw new Error("Invalid HTML share");
  // Keep existing links byte-for-byte compatible. Appending .js cannot enable scripts
  // without a matching signature issued to the owner.
  const mode = scripts ? ".js" : "";
  const signature = createHmac("sha256", secret)
    .update(`html-share:v1:${key}:${markerId}${mode}`).digest("base64url");
  return key.slice(0, 32) + "." + signature + mode;
}

export function matchesShare(token: string, key: string, markerId: string | null, secret: string) {
  const prefix = sharePrefix(token);
  if (!prefix || !markerId || !key.startsWith(prefix) || !validPreviewKey(key)) return false;
  const expected = shareToken(key, markerId, secret, shareStartsWithScripts(token));
  return timingSafeEqual(Buffer.from(token), Buffer.from(expected));
}
