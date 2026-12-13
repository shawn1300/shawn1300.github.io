import { bucket, enarsiPath, isLabSlug } from "@/lib/labs";
import { createAuthenticatedAdminContext } from "@/lib/supabase/authenticated-admin";

type Params = { params: Promise<{ slug: string }> };
const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };

function fail(status: number) {
  return new Response(null, { status, headers });
}

export async function GET(request: Request, { params }: Params) {
  const { slug } = await params;
  if (!isLabSlug(slug)) return fail(404);
  if (!(await createAuthenticatedAdminContext())) return fail(401);

  // Stream even the largest lab without publishing a reusable download link.
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  const path = `/storage/v1/object/authenticated/${bucket}/${slug}.bin`;
  const url = new URL(path, process.env.NEXT_PUBLIC_SUPABASE_URL);
  // Only ENARSI is mutable. Avoid a stale CDN response immediately after replacement.
  if (slug === "enarsi") url.searchParams.set("cacheNonce", crypto.randomUUID());
  const file = await fetch(url, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
    cache: "no-store",
    redirect: "error",
    signal: request.signal,
  });
  if (!file.ok || !file.body) return fail(502);
  return new Response(file.body, {
    headers: {
      ...headers,
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "Content-Type": "application/octet-stream",
      "Content-Disposition": "attachment",
    },
  });
}

export async function POST(request: Request, { params }: Params) {
  if ((await params).slug !== "enarsi") return fail(404);
  const context = await createAuthenticatedAdminContext();
  if (!context) return fail(401);
  if (request.headers.get("origin") !== new URL(request.url).origin) return fail(403);

  // Upload directly to Storage to avoid Vercel's request size limit.
  const { data, error } = await context.supabase.storage.from(bucket)
    .createSignedUploadUrl(enarsiPath, { upsert: true });
  if (error) return fail(502);
  return Response.json({ token: data.token }, { headers });
}
