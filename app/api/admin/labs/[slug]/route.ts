import { bucket, isLabSlug } from "@/lib/labs";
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
