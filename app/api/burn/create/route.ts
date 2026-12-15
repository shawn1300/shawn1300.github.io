import { burnFailure, burnJson, readBurnJson } from "@/lib/burn/http";
import { burnQuota, expiryHours } from "@/lib/burn/limits";
import { getBurnOwnerAccess } from "@/lib/burn/owner";
import { isBurnExpiry, readBurnCiphertext } from "@/lib/burn/protocol";
import { createAdminSupabase } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    if (request.headers.get("origin") !== new URL(request.url).origin) {
      return burnJson({ code: "INVALID_ORIGIN" }, 403);
    }
    const body = await readBurnJson(request, 24 * 1024);
    const { version, tokenDigest, expiry } = body;
    const message = readBurnCiphertext(body);
    if (
      version !== 1 ||
      !message ||
      !isBurnExpiry(expiry) ||
      typeof tokenDigest !== "string" ||
      tokenDigest.length !== 64 ||
      !/^[0-9a-f]{64}$/.test(tokenDigest)
    ) {
      return burnJson({ code: "INVALID_REQUEST" }, 400);
    }

    const db = createAdminSupabase();
    if (body.owner !== true) {
      const now = Date.now();
      const quota = burnQuota(request.headers, process.env.SUPABASE_SERVICE_ROLE_KEY!, now);
      const limited = () => Response.json({ code: "RATE_LIMITED" }, {
        status: 429,
        headers: { "Cache-Control": "no-store", "Retry-After": String(quota.retrySeconds) },
      });
      // Reserve one short-lived slot and store the encrypted envelope in the same
      // transaction. The primary key prevents parallel requests from reusing a slot.
      // No IP is stored. Slot digests have no shareable token and expire with the window.
      const { data: used, error } = await db.from("burn_messages")
        .select("token_digest").in("token_digest", quota.slots);
      if (error) return burnFailure("quota", error);
      const available = quota.slots.filter(slot => !used.some(row => row.token_digest === slot));
      const expiresAt = new Date(now + expiryHours[expiry] * 3600000).toISOString();
      for (const slot of available) {
        const { error: insertError } = await db.from("burn_messages").insert([
          { token_digest: slot, iv: "0".repeat(16), ciphertext: "0".repeat(23), expires_at: new Date(quota.reset).toISOString() },
          { token_digest: tokenDigest, iv: message.iv, ciphertext: message.ciphertext, expires_at: expiresAt },
        ]).retry(false);
        if (!insertError) return burnJson({ expiresAt }, 201);
        if (insertError.code !== "23505") return burnFailure("creation", insertError);
      }
      return limited();
    }

    // The admin-only form keeps its original privileges and owner/MFA checks.
    const access = await getBurnOwnerAccess();
    if (access === "unconfigured") return burnJson({ code: "UNCONFIGURED" }, 503);
    if (access === "signed-out") return burnJson({ code: "SIGN_IN_REQUIRED" }, 401);
    if (access === "forbidden") return burnJson({ code: "FORBIDDEN" }, 403);
    const { data, error } = await db.rpc("create_burn_message", {
      p_token_digest: tokenDigest,
      p_ciphertext: message.ciphertext,
      p_iv: message.iv,
      p_expiry: expiry,
    }).retry(false);

    if (error || typeof data !== "string") return burnFailure("creation", error);
    return burnJson({ expiresAt: data }, 201);
  } catch (error) {
    return burnFailure("creation", error);
  }
}
