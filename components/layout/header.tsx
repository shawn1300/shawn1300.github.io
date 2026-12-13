"use client";

import { Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { ThemeToggle } from "@/components/theme-toggle";
import { MusicPlayer } from "@/components/music/music-player";
import { SearchDialog } from "@/components/search/search-dialog";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Link, usePathname } from "@/i18n/navigation";
import { Brand } from "./brand";

const navItems = [
  { href: "/", label: "home" },
  { href: "/categories", label: "categories" },
  { href: "/archive", label: "archive" },
  { href: "/diaries", label: "diaries" },
  { href: "/gallery", label: "gallery" },
  { href: "/friends", label: "friends" },
  { href: "/about", label: "about" },
] as const;

export function Header() {
  const pathname = usePathname();
  const t = useTranslations("Navigation");

  return (
    <>
      <header className="sky-header">
        <Brand />
        <nav className="sky-nav">
          {navItems.map(({ href, label }) => {
            const active = pathname === href || (href !== "/" && pathname.startsWith(href + "/"))
              || (href === "/" && pathname.startsWith("/posts/"));
            return (
              <Link key={href} href={href} aria-current={active ? "page" : undefined}>
                {t(label)}
              </Link>
            );
          })}
        </nav>
        <div className="sky-tools">
          <button
            type="button"
            onClick={() => document.dispatchEvent(new CustomEvent("search:toggle"))}
            aria-label={t("search")}
            title={`${t("search")} (Ctrl+K)`}
          >
            <Search />
          </button>
          <MusicPlayer />
          <LanguageSwitcher />
          <ThemeToggle />
        </div>
      </header>
      <SearchDialog />
    </>
  );
}
