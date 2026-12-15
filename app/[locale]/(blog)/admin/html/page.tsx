import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { requireAdminPage } from "@/lib/supabase/authenticated-admin";
import { createAdminSupabase } from "@/lib/supabase/server";
import { previewFolder, validPreviewKey, validPreviewName } from "@/lib/html-preview";
import { bucket } from "@/lib/labs";
import { HtmlLibrary, type PreviewFile } from "./html-library";

export default async function HtmlPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  await requireAdminPage(locale);
  const t = await getTranslations({ locale, namespace: "Admin.html" });
  const store = createAdminSupabase().storage.from(bucket);
  const files: PreviewFile[] = [];
  let failed = false;
  for (let offset = 0; ; offset += 100) {
    const { data, error } = await store.list(previewFolder, {
      offset, limit: 100, sortBy: { column: "created_at", order: "desc" },
    });
    if (error) { failed = true; break; }
    for (const file of data) {
      if (!validPreviewKey(file.name) || !file.created_at) continue;
      const name = Buffer.from(file.name.slice(33, -4), "base64url").toString();
      if (validPreviewName(name)) files.push({
        key: file.name, name, created: file.created_at, size: Number(file.metadata?.size ?? 0),
      });
    }
    if (data.length < 100) break;
  }
  return (
    <section className="max-w-3xl space-y-6 py-3 sm:py-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">{t("title")}</h1>
        <p className="text-sm text-muted-foreground">{t("intro")}</p>
      </header>
      {failed ? <p role="alert">{t("failed")}</p> : <HtmlLibrary files={files} />}
    </section>
  );
}
