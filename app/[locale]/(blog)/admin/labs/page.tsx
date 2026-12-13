import { ArrowUpRight, BookOpen, Network } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { bucket, enarsiPath, labSlugs } from "@/lib/labs";
import { requireAdminPage } from "@/lib/supabase/authenticated-admin";
import { createAdminSupabase } from "@/lib/supabase/server";
import { ReplaceLab } from "./replace-lab";

export default async function LabsPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  await requireAdminPage(locale);
  const t = await getTranslations({ locale, namespace: "Admin.labs" });
  const { data } = await createAdminSupabase().storage.from(bucket).info(enarsiPath);
  const original = data?.etag?.replaceAll('"', "") === "57376a6f2689083c7b8214a5ce57a0e5";

  return (
    <section className="max-w-3xl space-y-6 py-3 sm:py-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">Cisco Lab</h1>
        <p className="text-sm text-muted-foreground">{t("intro")}</p>
      </header>
      <div className="divide-y rounded-xl border">
        {labSlugs.map((slug) => {
          const Icon = slug === "guide" ? BookOpen : Network;
          return (
            <Link key={slug} href={`/admin/labs/${slug}`} prefetch={false}
              className="group flex items-center gap-4 px-4 py-5 hover:bg-muted/50 sm:px-6">
              <Icon aria-hidden className="size-5 shrink-0 text-muted-foreground" />
              <div className="flex-1 space-y-1">
                <h2 className="font-medium">{t(slug)}</h2>
                {slug === "enarsi" && data && (
                  <p className="text-sm text-muted-foreground">{t(original ? "temporary" : "custom")}</p>
                )}
              </div>
              <ArrowUpRight aria-hidden className="size-4 text-muted-foreground group-hover:text-foreground" />
            </Link>
          );
        })}
      </div>
      <ReplaceLab />
    </section>
  );
}
