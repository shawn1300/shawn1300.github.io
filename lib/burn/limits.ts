import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import type { BurnExpiry } from "./protocol";

const windowMs = 10 * 60_000;
export const expiryHours: Record<BurnExpiry, number> = { "1h": 1, "24h": 24, "7d": 168 };

// Only consume the platform's IP header on Vercel. A local server shares one quota.
export function burnQuota(headers: Headers, secret: string, now = Date.now(), vercel = process.env.VERCEL === "1") {
  const address = vercel ? headers.get("x-vercel-forwarded-for")?.split(",")[0].trim() : undefined;
  const ip = address && isIP(address) ? address : "shared";
  const window = Math.floor(now / windowMs);
  const reset = (window + 1) * windowMs;
  const slots = Array.from({ length: 5 }, (_, index) =>
    createHmac("sha256", secret).update(`burn:quota:v1:${window}:${ip}:${index}`).digest("hex")
  );
  return { slots, reset, retrySeconds: Math.ceil((reset - now) / 1000) };
}
