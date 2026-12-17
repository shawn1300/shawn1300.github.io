import "server-only";
import { bucket } from "@/lib/labs";
import { previewFolder, validPreviewKey } from "@/lib/html-preview";

export const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
export const fail = (status: number) => new Response(null, { status, headers });

export async function streamPreview(key: string, request: Request) {
  if (!validPreviewKey(key)) return fail(404);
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
