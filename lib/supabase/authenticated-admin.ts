import "server-only";

import { adminAccess } from "./admin-access";
import { cache } from "react";
import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { createAdminSupabase, createServerSupabase } from "./server";

// Only use the cookie as a source of a token. Both identity and assurance
// must come from verified Supabase data, including for direct API requests.
export const getAdminSession = cache(async () => {
  const supabase = await createServerSupabase();
  const ownerId = process.env.BURN_OWNER_USER_ID?.trim().toLowerCase();
  if (!ownerId) return { status: "unconfigured" } as const;

  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return { status: "signed-out" } as const;

  const { data, error } = await supabase.auth.getClaims(session.access_token);
  if (error || !data) return { status: "signed-out" } as const;
  const { data: { user } } = await supabase.auth.getUser(session.access_token);
  const access = adminAccess(ownerId, data.claims, user);
  if (access.status !== "allowed") return access;
  return { ...access, supabase };
});

export async function requireAdminPage(locale: Locale) {
  const session = await getAdminSession();
  if (session.status !== "allowed") return redirect({ href: "/admin/login", locale });
  return session.supabase;
}

export async function createAuthenticatedAdminContext() {
  const session = await getAdminSession();
  if (session.status !== "allowed") return null;
  return { user: session.user, supabase: createAdminSupabase() };
}
