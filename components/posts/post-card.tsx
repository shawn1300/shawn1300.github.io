import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { formatDate } from "@/lib/utils";
import type { Post } from "@/types";

export function PostCard({ post, locale }: { post: Post; locale: Locale }) {
  // Split "series---title" for display only. Keep standalone titles intact.
  const parts = /^(.+?)\s*---\s*(.+)$/.exec(post.title);
  const date = post.published_at || post.created_at;
  return (
    <article>
      <Link className="sky-post" href={`/posts/${post.slug}`}>
        <div className="sky-copy">
          <div className="sky-meta">
            <time dateTime={date}>{formatDate(date, "yyyy.MM.dd", locale)}</time>
            {parts && <span>{parts[1]}</span>}
          </div>
          <h2>{parts?.[2] ?? post.title}</h2>
          {post.excerpt && <p className="line-clamp-2">{post.excerpt}</p>}
          <div className="sky-tags">
            {post.category && <span>{post.category.name}</span>}
            {post.tags?.map(tag => <span key={tag.id}>#{tag.name}</span>)}
          </div>
        </div>
        <ArrowRight size={17} strokeWidth={1.5} />
      </Link>
    </article>
  );
}
