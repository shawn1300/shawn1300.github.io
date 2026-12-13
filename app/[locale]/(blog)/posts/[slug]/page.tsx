import { notFound } from "next/navigation";
import { getPostBySlug } from "@/lib/posts";
import { MarkdownRenderer } from "@/components/posts/markdown-renderer";
import { CommentSection } from "@/components/comments/comment-section";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { TranslationPendingNotice } from "@/components/translation-pending-notice";
import { localizedAlternates } from "@/lib/i18n/metadata";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import type { Metadata } from "next";

interface PostPageProps {
  params: Promise<{ locale: Locale; slug: string }>;
}

export const revalidate = 60;

export async function generateMetadata({
  params,
}: PostPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const t = await getTranslations({ locale, namespace: "Post" });
  const post = await getPostBySlug(slug, locale);

  if (!post) {
    return { title: t("notFound") };
  }

  return {
    title: post.title,
    description: post.excerpt || post.title,
    alternates: localizedAlternates(locale, `/posts/${post.slug}`),
    openGraph: {
      title: post.title,
      description: post.excerpt || post.title,
      type: "article",
      publishedTime: post.published_at || post.created_at,
    },
  };
}

export default async function PostPage({ params }: PostPageProps) {
  const { locale, slug } = await params;
  const post = await getPostBySlug(slug, locale);

  if (!post) {
    notFound();
  }

  const t = await getTranslations({ locale, namespace: "Post" });
  return (
    <div className="sky-column sky-reading">
      <div className="sky-banner"><p>{t("title")}</p></div>
      <article>
        {locale !== "zh-CN" && post.translation_pending && (
          <TranslationPendingNotice />
        )}
        {/* Post header */}
        <header className="mb-10 space-y-4">
          {/* Meta */}
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <time dateTime={post.published_at || post.created_at}>
              {formatDate(post.published_at || post.created_at, undefined, locale)}
            </time>
            {post.category && (
              <>
                <span className="text-border">/</span>
                <span>{post.category.name}</span>
              </>
            )}
          </div>

          {/* Title */}
          <h1 className="text-2xl font-semibold tracking-tight text-foreground leading-tight">
            {post.title.replace("---", " · ")}
          </h1>

          {/* Tags */}
          {post.tags && post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <Badge key={tag.id} variant="secondary" className="text-[11px] font-normal">
                  {tag.name}
                </Badge>
              ))}
            </div>
          )}
        </header>

        {/* Cover image */}
        {post.cover_image && (
          <div className="mb-10">
            <img
              src={post.cover_image}
              alt={post.title}
              referrerPolicy="no-referrer"
              crossOrigin="anonymous"
              className="w-full rounded-lg"
            />
          </div>
        )}

        {/* Content */}
        <MarkdownRenderer content={post.content} />
      </article>

      {/* Divider */}
      <hr className="my-16 border-border/40" />

      {/* Comments */}
      <CommentSection postId={post.id} />
    </div>
  );
}
