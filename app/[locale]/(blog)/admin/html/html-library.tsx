"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { FileCode2, Link2, Link2Off, Trash2, Upload, X } from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/client";
import { bucket } from "@/lib/labs";
import { HtmlFrame } from "@/components/html-frame";
import { previewFolder, previewLimit, validPreviewName } from "@/lib/html-preview";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type ShareLinks = { standard: string; interactive: string };
export type PreviewFile = { key: string; name: string; created: string; size: number; links: ShareLinks | null };
type Status = "invalid" | "uploading" | "deleting" | "loading" | "failed" | "saved" | "removed" | "sharing" | "shared" | "revoked";

export function HtmlLibrary({ files }: { files: PreviewFile[] }) {
  const t = useTranslations("Admin.html");
  const fmt = useFormatter();
  const router = useRouter();
  const [refreshing, refresh] = useTransition();
  const [status, setStatus] = useState<Status | null>(null);
  const [current, setCurrent] = useState<{ name: string; html: string } | null>(null);
  const [scripts, setScripts] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const busy = status === "sharing" || refreshing || status === "uploading" || status === "deleting" || status === "loading";

  async function toggleShare(file: PreviewFile) {
    if (busy || (file.links && !window.confirm(t("revokeConfirm", { name: file.name })))) return;
    setStatus("sharing");
    try {
      const response = await fetch("/api/admin/html", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: file.key, shared: !file.links }),
      });
      if (!response.ok) throw new Error();
      setStatus(file.links ? "revoked" : "shared");
      refresh(() => router.refresh());
    } catch {
      setStatus("failed");
    }
  }

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const file = new FormData(form).get("file");
    if (busy) return;
    if (!(file instanceof File) || !validPreviewName(file.name) || !file.size || file.size > previewLimit) {
      return setStatus("invalid");
    }
    setStatus("uploading");
    try {
      const response = await fetch("/api/admin/html", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: file.name, size: file.size }),
      });
      if (!response.ok) throw new Error();
      const { key, token } = await response.json();
      const contentType = "application/octet-stream";
      const { error } = await createClient().storage.from(bucket).uploadToSignedUrl(
        previewFolder + "/" + key, token, new Blob([file], { type: contentType }),
        { contentType, upsert: false, cacheControl: "0" }
      );
      if (error) throw error;
      form.reset();
      setStatus("saved");
      refresh(() => router.refresh());
    } catch {
      setStatus("failed");
    }
  }

  async function openFile(file: PreviewFile, remove = false) {
    if (busy || (remove && !window.confirm(t("confirm", { name: file.name })))) return;
    setStatus(remove ? "deleting" : "loading");
    try {
      const response = await fetch("/api/admin/html?key=" + encodeURIComponent(file.key), {
        method: remove ? "DELETE" : "GET", cache: "no-store",
      });
      if (!response.ok) throw new Error();
      if (remove) {
        setStatus("removed");
        refresh(() => router.refresh());
        return;
      }
      const html = await response.text();
      setScripts(false);
      setCurrent({ name: file.name, html });
      setStatus(null);
      dialog.current?.showModal();
    } catch {
      setStatus("failed");
    }
  }

  return (
    <>
      <form className="space-y-3" onSubmit={upload}>
        <label className="block space-y-2 text-sm">
          <span>{t("hint")}</span>
          <Input name="file" required type="file" accept=".html,.htm" disabled={busy} />
        </label>
        <Button disabled={busy} type="submit"><Upload />{t("upload")}</Button>
        <p role="status" className="text-sm text-muted-foreground">{status && t(status)}</p>
      </form>
      {!files.length && <p className="text-muted-foreground">{t("empty")}</p>}
      <ul className="divide-y">
        {files.map(file => (
          <li key={file.key} className="flex flex-wrap items-center gap-3 py-4">
            <FileCode2 className="size-5 shrink-0 text-muted-foreground" />
            <div className="min-w-0 flex-1 basis-48">
              <p className="wrap-anywhere">{file.name}</p>
              <span className="text-xs text-muted-foreground">
                {fmt.dateTime(new Date(file.created), { dateStyle: "medium", timeStyle: "short" })}
                {" · "}{fmt.number(file.size / 1024, { maximumFractionDigits: 1 })} KiB
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="outline" disabled={busy} onClick={() => openFile(file)}>{t("preview")}</Button>
              <Button variant={file.links ? "ghost" : "outline"} disabled={busy} onClick={() => toggleShare(file)}>
                {file.links ? <Link2Off /> : <Link2 />}{t(file.links ? "revoke" : "share")}
              </Button>
              <Button variant="ghost" size="icon" disabled={busy} aria-label={t("delete", { name: file.name })}
                onClick={() => openFile(file, true)}><Trash2 /></Button>
            </div>
            {file.links && (
              <ShareOptions key={file.links.standard} links={file.links} disabled={busy} />
            )}
          </li>
        ))}
      </ul>
      <dialog ref={dialog} aria-label={t("preview")} onClose={() => setCurrent(null)}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-background text-foreground open:flex open:flex-col">
        <header className="flex flex-wrap items-center gap-3 border-b px-4 py-2">
          <strong className="min-w-0 flex-1 truncate">{current?.name}</strong>
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={scripts} onChange={event => setScripts(event.target.checked)} />
            {t("scripts")}
          </label>
          <Button size="icon" variant="outline" aria-label={t("close")} onClick={() => dialog.current?.close()}><X /></Button>
        </header>
        {current && <HtmlFrame title={current.name} html={current.html} scripts={scripts} />}
      </dialog>
    </>
  );
}

function ShareOptions({ links, disabled }: { links: ShareLinks; disabled: boolean }) {
  const t = useTranslations("Admin.html");
  const [scripts, setScripts] = useState(false);
  const token = scripts ? links.interactive : links.standard;
  return (
    <div className="flex w-full flex-wrap items-center gap-3 rounded-lg bg-muted/50 p-3">
      <div className="min-w-0 flex-1 basis-56 space-y-1">
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={scripts} disabled={disabled}
            onChange={event => setScripts(event.target.checked)} />
          {t("autoScripts")}
        </label>
        <p className="text-xs text-muted-foreground">{t("autoScriptsHint")}</p>
      </div>
      <CopyLink key={token} token={token} disabled={disabled} />
    </div>
  );
}

function CopyLink({ token, disabled }: { token: string; disabled: boolean }) {
  const t = useTranslations("Admin.html");
  const [manual, setManual] = useState("");
  const [copied, setCopied] = useState(false);

  async function copy() {
    const url = new URL("/html#" + token, window.location.origin).href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setManual(url);
    }
  }

  return manual ? (
    <Input autoFocus readOnly value={manual} aria-label={t("copy")} className="w-44"
      onFocus={event => event.target.select()} onClick={event => event.currentTarget.select()} />
  ) : (
    <Button disabled={disabled} onClick={copy}><Link2 />{t(copied ? "copied" : "copy")}</Button>
  );
}
