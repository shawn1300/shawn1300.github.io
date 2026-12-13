import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ArrowLeft } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { localePath, type Locale } from "@/i18n/routing";
import { isLabSlug } from "@/lib/labs";
import { requireAdminPage } from "@/lib/supabase/authenticated-admin";
import { LabViewer } from "./lab-viewer";

export const metadata = { robots: { index: false, follow: false } };

export default async function LabPage({ params }: { params: Promise<{ locale: Locale; slug: string }> }) {
  const { locale, slug } = await params;
  await requireAdminPage(locale);
  if (!isLabSlug(slug)) notFound();
  const t = await getTranslations({ locale, namespace: "Admin.labs" });
  return (
    <main className="flex h-dvh flex-col">
      <header className="sky-lab-head flex h-11 shrink-0 items-center gap-4 border-b px-4 text-sm">
        <Link href="/admin/labs" className="flex shrink-0 items-center gap-2 hover:underline">
          <ArrowLeft className="size-4" aria-hidden /> Cisco Lab
        </Link>
        <h1 className="truncate text-muted-foreground">{t(slug)}</h1>
      </header>
      <LabViewer key={slug} slug={slug} catalog={localePath(locale, "/admin/labs")} />
    </main>
  );
}
