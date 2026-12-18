"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { FileCode2 } from "lucide-react";
import { HtmlFrame } from "@/components/html-frame";
import { sharePrefix, shareStartsWithScripts } from "@/lib/html-preview";
import { Button } from "@/components/ui/button";

function subscribe(update: () => void) {
  window.addEventListener("hashchange", update);
  return () => window.removeEventListener("hashchange", update);
}

export function SharedHtml() {
  const token = useSyncExternalStore(subscribe, () => window.location.hash.slice(1), () => null);
  return <Viewer key={token} token={token} />;
}

function Viewer({ token }: { token: string | null }) {
  const t = useTranslations("Admin.html");
  const [scripts, setScripts] = useState(() => shareStartsWithScripts(token));
  const [html, setHtml] = useState<string | null>(null);
  const [status, setStatus] = useState<"loading" | "unavailable" | "readError">("loading");

  useEffect(() => {
    if (token === null) return;
    const controller = new AbortController();
    async function open() {
      if (!token || !sharePrefix(token)) return setStatus("unavailable");
      try {
        const response = await fetch("/api/html/preview", {
          method: "POST", headers: { Authorization: "Bearer " + token },
          credentials: "omit", cache: "no-store", signal: controller.signal, redirect: "error",
        });
        if (response.status === 404) return setStatus("unavailable");
        if (!response.ok) throw new Error();
        setHtml(await response.text());
      } catch {
        if (!controller.signal.aborted) setStatus("readError");
      }
    }
    void open();
    return () => controller.abort();
  }, [token]);

  return (
    <main className="flex h-dvh flex-col">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3 text-sm">
        <h1 className="flex items-center gap-2 font-medium"><FileCode2 className="size-4" />{t("title")}</h1>
        {html !== null && (
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={scripts} onChange={event => setScripts(event.target.checked)} />
            {t("scripts")}
          </label>
        )}
      </header>
      {html !== null ? (
        <HtmlFrame title={t("title")} html={html} scripts={scripts} />
      ) : (
        <div className="m-auto max-w-md space-y-4 p-6 text-center text-sm text-muted-foreground">
          <p role="status">{t(status)}</p>
          {status === "readError" && <Button onClick={() => window.location.reload()}>{t("retry")}</Button>}
        </div>
      )}
    </main>
  );
}
