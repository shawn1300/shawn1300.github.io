import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { localizedAlternates } from "@/lib/i18n/metadata";
import { getAllDiaries } from "@/lib/diaries";
import { formatDate } from "@/lib/utils";
import type { Diary } from "@/types";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Diaries" });
  return { title: t("title"), description: t("description", { count: 0 }), alternates: localizedAlternates(locale, "/diaries") };
}

export const revalidate = 60;

interface GroupedDiaries {
  [year: string]: {
    [month: string]: Diary[];
  };
}

export default async function DiariesPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Diaries" });
  const diaries = await getAllDiaries(locale);

  // 按年份和月份分组
  const grouped: GroupedDiaries = {};
  for (const diary of diaries) {
    const [year, month] = formatDate(diary.created_at, "yyyy-MM", locale).split("-");

    if (!grouped[year]) grouped[year] = {};
    if (!grouped[year][month]) grouped[year][month] = [];
    grouped[year][month].push(diary);
  }

  const years = Object.keys(grouped).sort((a, b) => Number(b) - Number(a));
  const monthNames = Array.from({ length: 12 }, (_, month) =>
    new Intl.DateTimeFormat(locale, { month: "short", timeZone: "Asia/Shanghai" }).format(new Date(Date.UTC(2024, month, 1)))
  );

  return (
    <div className="sky-folio">
      <div className="sky-window" aria-hidden="true" />
      <div className="sky-journal">
        <h1>{t("title")}</h1>
        <p>{t("description", { count: diaries.length })}</p>
        {!years.length && <p>{t("empty")}</p>}
        {years.map(year => (
          <div key={year}>
            <h2>{year}</h2>
            {Object.keys(grouped[year]).sort().reverse().map(month => (
              <section key={month}>
                <h3>{monthNames[Number(month) - 1]}</h3>
                <div>
                  {grouped[year][month].map(diary => (
                    <Link key={diary.id} href={`/diaries/${diary.slug}`}>
                      <time dateTime={diary.created_at}>{formatDate(diary.created_at, "MM.dd", locale)}</time>
                      <span>{diary.title}</span>
                      <ArrowRight size={14} strokeWidth={1.5} />
                    </Link>
                  ))}
                </div>
              </section>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
