"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { bucket, enarsiPath, isLabDocument, maxLabBytes } from "@/lib/labs";
import { createClient } from "@/lib/supabase/client";

export function ReplaceLab() {
  const t = useTranslations("Admin.labs");
  const router = useRouter();
  const [state, setState] = useState<"invalid" | "uploading" | "saved" | "failed" | "idle">("idle");
  const busy = state === "uploading";

  async function replace(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const file = new FormData(form).get("lab");
    if (busy || !(file instanceof File)) return;
    try {
      if (!/\.html?$/i.test(file.name) || file.size > maxLabBytes || !isLabDocument(await file.text())) {
        return setState("invalid");
      }
      if (!window.confirm(t("confirm", { name: file.name }))) return;
      setState("uploading");
      const res = await fetch("/api/admin/labs/enarsi", { method: "POST" });
      if (!res.ok) throw new Error("Upload authorization failed");
      const { token } = await res.json();
      const contentType = "application/octet-stream";
      const { error } = await createClient().storage.from(bucket).uploadToSignedUrl(
        enarsiPath, token, new Blob([file], { type: contentType }),
        { upsert: true, contentType, cacheControl: "0" }
      );
      if (error) throw error;
      form.reset();
      setState("saved");
      router.refresh();
    } catch {
      setState("failed");
    }
  }

  return (
    <details className="rounded-xl border p-4 text-sm sm:p-6">
      <summary className="cursor-pointer font-medium">{t("replace")}</summary>
      <form onSubmit={replace} className="mt-4 space-y-3">
        <label className="block space-y-3">
          <span className="text-muted-foreground">{t("hint")}</span>
          <Input required type="file" name="lab" disabled={busy} accept=".html,.htm"
            onChange={() => setState("idle")} />
        </label>
        <Button type="submit" disabled={busy}>{t("replace")}</Button>
        {state !== "idle" && <p role="status">{t(state)}</p>}
      </form>
    </details>
  );
}
