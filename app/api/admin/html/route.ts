import { createAuthenticatedAdminContext } from "@/lib/supabase/authenticated-admin";
import { previewFolder, previewLimit, validPreviewKey, validPreviewName } from "@/lib/html-preview";
import { bucket } from "@/lib/labs";

import { shareFolder } from "@/lib/html-share";
import { fail, headers, streamPreview } from "@/lib/html-stream";

export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return fail(403);
  const context = await createAuthenticatedAdminContext();
  if (!context) return fail(401);
  const body = await request.json().catch(() => null);
  if (!validPreviewName(body?.name) || !Number.isSafeInteger(body.size) || body.size < 1 || body.size > previewLimit) {
    return fail(400);
  }
  const id = crypto.randomUUID().replaceAll("-", "");
  const key = id + "-" + Buffer.from(body.name).toString("base64url") + ".bin";
  const { data, error } = await context.supabase.storage.from(bucket)
    .createSignedUploadUrl(previewFolder + "/" + key, { upsert: false });
  if (error) return fail(502);
  return Response.json({ key, token: data.token }, { headers });
}

export async function GET(request: Request) {
  const key = new URL(request.url).searchParams.get("key");
  if (!validPreviewKey(key)) return fail(400);
  if (!(await createAuthenticatedAdminContext())) return fail(401);
  return streamPreview(key, request);
}

export async function PATCH(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return fail(403);
  const context = await createAuthenticatedAdminContext();
  if (!context) return fail(401);
  const body = await request.json().catch(() => null);
  if (!validPreviewKey(body?.key) || typeof body.shared !== "boolean") return fail(400);
  const store = context.supabase.storage.from(bucket);
  const marker = shareFolder + "/" + body.key;
  if (body.shared) {
    const file = await store.info(previewFolder + "/" + body.key);
    if (file.error || !file.data) return fail(404);
    const { error } = await store.upload(marker, new Uint8Array([1]), {
      contentType: "application/octet-stream", upsert: false, cacheControl: "0",
    });
    if (error && error.statusCode !== "409") return fail(502);
  } else {
    const { error } = await store.remove([marker]);
    if (error) return fail(502);
  }
  return new Response(null, { status: 204, headers });
}

export async function DELETE(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return fail(403);
  const key = new URL(request.url).searchParams.get("key");
  if (!validPreviewKey(key)) return fail(400);
  const context = await createAuthenticatedAdminContext();
  if (!context) return fail(401);
  const { error } = await context.supabase.storage.from(bucket).remove([shareFolder + "/" + key, previewFolder + "/" + key]);
  return error ? fail(502) : new Response(null, { status: 204, headers });
}
