import { createAuthenticatedAdminContext } from "@/lib/supabase/authenticated-admin";
import { previewFolder, previewLimit, validPreviewKey, validPreviewName } from "@/lib/html-preview";
import { bucket } from "@/lib/labs";

const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
const fail = (status: number) => new Response(null, { status, headers });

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

  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  const path = `/storage/v1/object/authenticated/${bucket}/${previewFolder}/${key}`;
  const url = new URL(path, process.env.NEXT_PUBLIC_SUPABASE_URL);
  url.searchParams.set("cacheNonce", crypto.randomUUID());
  const file = await fetch(url, {
    headers: { apikey: secret, Authorization: `Bearer ${secret}` },
    cache: "no-store", redirect: "error", signal: request.signal,
  });
  if (!file.ok || !file.body) return fail(file.status === 400 || file.status === 404 ? 404 : 502);
  return new Response(file.body, {
    headers: {
      ...headers,
      "Content-Type": "application/octet-stream",
      "Content-Disposition": "attachment",
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "Cross-Origin-Resource-Policy": "same-origin",
    },
  });
}

export async function DELETE(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return fail(403);
  const key = new URL(request.url).searchParams.get("key");
  if (!validPreviewKey(key)) return fail(400);
  const context = await createAuthenticatedAdminContext();
  if (!context) return fail(401);
  const { error } = await context.supabase.storage.from(bucket).remove([previewFolder + "/" + key]);
  return error ? fail(502) : new Response(null, { status: 204, headers });
}
