import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AdminSidebar } from "@/components/admin/sidebar";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/routing";
import { requireAdminPage } from "@/lib/supabase/authenticated-admin";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getTranslations({ locale, namespace: "Admin" });
  return { title: t("metadataTitle"), robots: { index: false, follow: false } };
}

export default async function AdminLayout({ params, children }: Props & { children: React.ReactNode }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  await requireAdminPage(locale);
  return (
    <div className="sky-admin flex min-h-screen flex-col md:flex-row">
      <AdminSidebar />
      <div className="sky-workspace min-w-0 flex-1">
        <div className="sky-admin-body">{children}</div>
      </div>
    </div>
  );
}
