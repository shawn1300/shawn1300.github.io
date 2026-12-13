"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";

type Props = {
  status: "signed-out" | "verify" | "enroll" | "forbidden" | "unconfigured";
  factorId?: string;
  adminPath: string;
};

export function LoginForm({ status, factorId, adminPath }: Props) {
  const t = useTranslations("Admin.login");
  const mfa = useTranslations("Admin.mfa");
  const [enrollment, setEnrollment] = useState<{ id: string; qr: string; secret: string }>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const isPassword = status === "signed-out";
  const needsCode = status === "verify" || !!enrollment;

  async function run(action: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await action();
    } catch {
      setError(mfa("error"));
    } finally {
      setBusy(false);
    }
  }

  async function enroll() {
    const { mfa: auth } = createClient().auth;
    const { data: factors, error: listError } = await auth.listFactors();
    if (listError) throw listError;
    if (factors.totp.length) return window.location.reload();

    // A reload during setup leaves an unverified factor with the same name.
    for (const factor of factors.all) {
      if (factor.status === "unverified" && factor.friendly_name === "Shawn Blog") {
        const { error } = await auth.unenroll({ factorId: factor.id });
        if (error) throw error;
      }
    }
    const { data, error } = await auth.enroll({
      factorType: "totp", friendlyName: "Shawn Blog", issuer: "Shawn Blog",
    });
    if (error) throw error;
    setEnrollment({ id: data.id, qr: data.totp.qr_code, secret: data.totp.secret });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    void run(async () => {
      const { auth } = createClient();
      if (isPassword) {
        const { error } = await auth.signInWithPassword({
          email: String(fields.get("email")).trim(),
          password: String(fields.get("password")),
        });
        if (error) return setError(t("failed"));
        window.location.reload();
        return;
      }
      const id = enrollment?.id ?? factorId;
      if (!id) throw new Error("Missing factor");
      const { error } = await auth.mfa.challengeAndVerify({ factorId: id, code: String(fields.get("code")) });
      if (error) return setError(mfa("wrongCode"));
      window.location.replace(adminPath);
    });
  }

  async function signOut() {
    const { error } = await createClient().auth.signOut({ scope: "local" });
    if (error) throw error;
    window.location.reload();
  }

  return (
    <div className="mx-auto flex min-h-[70dvh] w-full max-w-sm flex-col justify-center gap-5 px-5 py-10">
      <div className="space-y-2">
        <h1 className="text-xl font-semibold">{isPassword ? t("title") : mfa("title")}</h1>
        {!isPassword && <p className="text-sm leading-relaxed text-muted-foreground">{mfa(status)}</p>}
      </div>
      {status === "enroll" && !enrollment && (
        <Button disabled={busy} onClick={() => run(enroll)}>{mfa("start")}</Button>
      )}
      {enrollment && (
        <div className="space-y-3 text-sm">
          <div className="mx-auto w-fit rounded-lg bg-white p-3">
            {/* Supabase returns a locally displayed SVG data URL containing the enrollment secret. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={enrollment.qr} width={208} height={208} alt={mfa("qr")} />
          </div>
          <details>
            <summary className="cursor-pointer text-muted-foreground">{mfa("manual")}</summary>
            <code className="mt-2 block select-all break-all">{enrollment.secret}</code>
          </details>
        </div>
      )}
      {(isPassword || needsCode) && (
        <form onSubmit={submit} className="space-y-4">
          {isPassword ? (
            <>
              <Input name="email" type="email" autoComplete="username" aria-label={t("email")} placeholder={t("email")} required />
              <Input name="password" type="password" autoComplete="current-password" aria-label={t("password")} placeholder={t("password")} required />
            </>
          ) : (
            <label className="block space-y-2 text-sm">
              <span>{mfa("code")}</span>
              <Input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}"
                required maxLength={6} placeholder="000000" className="h-12 text-center font-mono tracking-[0.4em] md:text-xl" />
            </label>
          )}
          <Button type="submit" disabled={busy} className="h-10 w-full">
            {busy ? t("submitting") : isPassword ? t("submit") : mfa("confirm")}
          </Button>
        </form>
      )}
      {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
      {!isPassword && status !== "unconfigured" && (
        <Button variant="ghost" disabled={busy} onClick={() => run(signOut)}>{mfa("cancel")}</Button>
      )}
    </div>
  );
}
