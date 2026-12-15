import { Brand } from "@/components/layout/brand";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { ThemeProvider } from "@/components/theme-provider";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { localePath, type Locale } from "@/i18n/routing";

import { BurnReader } from "./burn-reader";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Burn" });

  return {
    title: t("title"),
    description: t("metadataDescription"),
    robots: { index: false, follow: false, noarchive: true },
    referrer: "no-referrer",
  };
}

export default async function BurnPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Burn" });

  return (
    <ThemeProvider>
      <main className="sky-access">
        <Card className="border-0 shadow-none bg-transparent">
          <Brand />
          <CardHeader className="border-b border-border px-0 py-4">
            <h1 className="text-xl font-semibold tracking-tight">{t("title")}</h1>
          </CardHeader>
          <CardContent className="px-0 py-4">
            <BurnReader readPath={localePath(locale, "/burn")} />
          </CardContent>
        </Card>
      </main>
    </ThemeProvider>
  );
}
