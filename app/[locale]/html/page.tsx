import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { ThemeProvider } from "@/components/theme-provider";
import { SharedHtml } from "./shared-html";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Admin.html" });
  return {
    title: t("title"),
    robots: { index: false, follow: false, noarchive: true },
    referrer: "no-referrer",
  };
}

export default async function HtmlPreview({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <ThemeProvider><SharedHtml /></ThemeProvider>;
}
