import "server-only";

import { getAdminSession } from "@/lib/supabase/authenticated-admin";

export async function getBurnOwnerAccess() {
  const { status } = await getAdminSession();
  return status === "verify" || status === "enroll" ? "signed-out" : status;
}
