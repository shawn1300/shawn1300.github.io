"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { isLabDocument, isLabSlug, type LabSlug } from "@/lib/labs";
import { buildLabDocument, labHash } from "@/lib/lab-document";

export function LabViewer({ slug, catalog }: { slug: LabSlug; catalog: string }) {
  const t = useTranslations("Admin.labs");
  const frame = useRef<HTMLIFrameElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "failed" | "storage">("loading");

  useEffect(() => {
    const abort = new AbortController();
    let key = "";
    function receive({ source, data, origin }: MessageEvent) {
      if (!key || !source || source !== frame.current?.contentWindow || origin !== "null" || !data) return;
      const hash = labHash(data.hash);
      if (data.type === "open") {
        if (data.slug === "catalog") window.location.assign(catalog);
        if (isLabSlug(data.slug)) window.location.assign(catalog + "/" + data.slug + hash);
      } else if (data.type === "select" && hash) {
        history.replaceState(history.state, "", hash);
      } else if (data.type === "save" && typeof data.value === "string" && data.value.length <= 2_000_000) {
        try {
          localStorage.setItem(key, data.value);
        } catch {
          setStatus("storage");
        }
      }
    }

    async function load() {
      const response = await fetch("/api/admin/labs/" + slug, { cache: "no-store", signal: abort.signal });
      if (response.status === 401) return window.location.reload();
      if (!response.ok) throw new Error("Lab unavailable");
      const bytes = await response.arrayBuffer();
      const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
      if (abort.signal.aborted || !frame.current) return;
      const html = new TextDecoder().decode(bytes);
      if (!isLabDocument(html)) throw new Error("Invalid lab");
      key = "cisco-lab:" + slug + ":" + Array.from(digest, n => n.toString(16).padStart(2, "0")).join("");
      let saved = null;
      try {
        saved = localStorage.getItem(key);
        setStatus("ready");
      } catch {
        setStatus("storage");
      }
      frame.current.srcdoc = buildLabDocument(html, location.hash, saved);
    }

    window.addEventListener("message", receive);
    load().catch(() => { if (!abort.signal.aborted) setStatus("failed"); });
    return () => {
      abort.abort();
      window.removeEventListener("message", receive);
    };
  }, [catalog, slug]);

  return (
    <>
      {status !== "ready" && <p role="status" className="p-4 text-sm">{t(status)}</p>}
      <iframe ref={frame} title={t(slug)} referrerPolicy="no-referrer"
        sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
        className="min-h-0 w-full flex-1 border-0" />
    </>
  );
}
