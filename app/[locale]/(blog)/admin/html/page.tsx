import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { requireAdminPage } from "@/lib/supabase/authenticated-admin";
import { createAdminSupabase } from "@/lib/supabase/server";
import { previewFolder, validPreviewKey, validPreviewName } from "@/lib/html-preview";
import { shareFolder, shareToken } from "@/lib/html-share";
import { bucket } from "@/lib/labs";
import { HtmlLibrary, type PreviewFile } from "./html-library";

async function listFiles(folder: string) {
  const store = createAdminSupabase().storage.from(bucket);
  const result = [];
  for (let offset = 0; ; offset += 100) {
    const { data, error } = await store.list(folder, {
      offset, limit: 100, sortBy: { column: "name", order: "asc" },
    });
    if (error) return null;
    result.push(...data);
    if (data.length < 100) return result;
  }
}

export default async function HtmlPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  await requireAdminPage(locale);
  const t = await getTranslations({ locale, namespace: "Admin.html" });
  const [originals, shares] = await Promise.all([listFiles(previewFolder), listFiles(shareFolder)]);
  const markers = new Map(shares?.map(item => [item.name, item.id]));
  const files: PreviewFile[] = [];
  for (const file of originals ?? []) {
    if (!validPreviewKey(file.name) || !file.created_at) continue;
    const name = Buffer.from(file.name.slice(33, -4), "base64url").toString();
    const marker = markers.get(file.name);
    if (validPreviewName(name)) files.push({
      key: file.name, name, created: file.created_at, size: Number(file.metadata?.size ?? 0),
      links: marker ? {
        standard: shareToken(file.name, marker, process.env.SUPABASE_SERVICE_ROLE_KEY!),
        interactive: shareToken(file.name, marker, process.env.SUPABASE_SERVICE_ROLE_KEY!, true),
      } : null,
    });
  }
  files.sort((a, b) => Date.parse(b.created) - Date.parse(a.created));
  return (
    <section className="max-w-3xl space-y-6 py-3 sm:py-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">{t("title")}</h1>
        <p className="text-sm text-muted-foreground">{t("intro")}</p>
      </header>
      {!originals || !shares ? <p role="alert">{t("failed")}</p> : <HtmlLibrary files={files} />}
    </section>
  );
}
