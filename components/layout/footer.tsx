"use client";

import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

export function Footer() {
  const t = useTranslations("Footer");
  const burn = useTranslations("Burn");
  return (
    <footer className="border-t border-border/60 text-muted-foreground">
      <div className="mx-auto grid min-h-[68px] w-[90%] max-w-[1150px] grid-cols-[1fr_auto] items-center gap-x-3 py-3 text-xs sm:grid-cols-[1fr_auto_1fr]">
        <p>
          &copy; {new Date().getFullYear()} Shawn.
        </p>
        <p className="col-span-2 row-start-2 pb-1 text-[11px] italic tracking-wide sm:col-span-1 sm:row-start-auto sm:pb-0 sm:text-xs">
          {t("motto")}
        </p>
        <div className="col-start-2 row-start-1 flex items-center justify-self-end gap-1 sm:col-start-3">
          <Link href="/burn" className="px-2 py-3 hover:text-foreground">{burn("title")}</Link>
          <a
            href="https://space.bilibili.com/4790056"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 min-w-10 items-center justify-center gap-1.5 rounded-md px-2 transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            aria-label="Bilibili"
            title="Bilibili"
          >
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-4 w-4"
            >
              <path d="M7.172 2.757L10.414 6h3.171l3.243-3.242a1 1 0 0 1 1.415 1.415l-1.829 1.827L18.5 6A3.5 3.5 0 0 1 22 9.5v8a3.5 3.5 0 0 1-3.5 3.5h-13A3.5 3.5 0 0 1 2 17.5v-8A3.5 3.5 0 0 1 5.5 6h2.085L5.757 4.171a1 1 0 0 1 1.415-1.415zM18.5 8h-13a1.5 1.5 0 0 0-1.493 1.356L4 9.5v8a1.5 1.5 0 0 0 1.356 1.493L5.5 19h13a1.5 1.5 0 0 0 1.493-1.356L20 17.5v-8A1.5 1.5 0 0 0 18.5 8zM8 11a1 1 0 0 1 1 1v2a1 1 0 0 1-2 0v-2a1 1 0 0 1 1-1zm8 0a1 1 0 0 1 1 1v2a1 1 0 0 1-2 0v-2a1 1 0 0 1 1-1z"/>
            </svg>
            <span className="hidden sm:inline">Bilibili</span>
          </a>
          <a
            href="https://github.com/shawn1300"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 min-w-10 items-center justify-center gap-1.5 rounded-md px-2 transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            aria-label="GitHub"
            title="GitHub"
          >
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-4 w-4"
            >
              <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0012 2z" />
            </svg>
            <span className="hidden sm:inline">GitHub</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
