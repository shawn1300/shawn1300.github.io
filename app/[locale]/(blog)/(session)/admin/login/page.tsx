import { Brand } from "@/components/layout/brand";
import type { Metadata } from "next";
import { redirect } from "@/i18n/navigation";
import { localePath, type Locale } from "@/i18n/routing";
import { getAdminSession } from "@/lib/supabase/authenticated-admin";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const session = await getAdminSession();
  if (session.status === "allowed") return redirect({ href: "/admin", locale });

  return (
    <div className="sky-access sky-login">
      <section>
        <Brand />
        <LoginForm
          status={session.status}
          factorId={session.status === "verify" ? session.factorId : undefined}
          adminPath={localePath(locale, "/admin")}
        />
      </section>
    </div>
  );
}
