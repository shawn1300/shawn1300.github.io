import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { localizedAlternates } from "@/lib/i18n/metadata";
import { getAllPublishedPosts, getCategoriesWithCount } from "@/lib/posts";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Categories" });
  return { title: t("title"), description: t("description"), alternates: localizedAlternates(locale, "/categories") };
}

export const revalidate = 60;

export default async function CategoriesPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Categories" });
  const [categories, posts] = await Promise.all([getCategoriesWithCount(locale), getAllPublishedPosts(locale)]);

  return (
    <div className="sky-column sky-categories">
      <div className="sky-banner">
        <h1>
          {t("title")}
        </h1>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {t("description")}
        </p>
      </div>

      {categories.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("empty")}</p>
      ) : (
        <div className="space-y-1">
          {categories.map((cat) => (
            <details key={cat.id}>
              <summary>
                {cat.name}
                <span className="float-right text-xs text-muted-foreground">
                  {t("postCount", { count: cat.count })}
                </span>
              </summary>
              {posts.filter(post => post.category_id === cat.id).map(post => (
                <Link key={post.id} className="sky-row" href={`/posts/${post.slug}`}>
                  {post.title}
                </Link>
              ))}
              <Link className="sky-filter" href={`/?category=${cat.slug}`}>{cat.name} →</Link>
            </details>
          ))}
        </div>
      )}
    </div>
  );
}
