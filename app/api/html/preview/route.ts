import { matchesShare, shareFolder } from "@/lib/html-share";
import { sharePrefix } from "@/lib/html-preview";
import { fail, streamPreview } from "@/lib/html-stream";
import { bucket } from "@/lib/labs";
import { createAdminSupabase } from "@/lib/supabase/server";

export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return fail(403);
  const auth = request.headers.get("authorization");
  const token = auth?.startsWith("Bearer ") ? auth.slice(7) : "";
  const prefix = sharePrefix(token);
  if (!prefix) return fail(404);

  // Resolve only active shares. Never take a storage path from the visitor.
  const store = createAdminSupabase().storage.from(bucket);
  const { data, error } = await store.list(shareFolder, { search: prefix, limit: 2 });
  if (error) return fail(502);
  const marker = data.find(item =>
    matchesShare(token, item.name, item.id, process.env.SUPABASE_SERVICE_ROLE_KEY!)
  );
  return marker ? streamPreview(marker.name, request) : fail(404);
}
