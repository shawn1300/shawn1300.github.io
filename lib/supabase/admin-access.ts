type Factor = { id: string; factor_type: string; status: string };

// The caller supplies verified claims and a fresh user record from Auth.
export function adminAccess(
  ownerId: string,
  claims: { sub: string; aal?: string },
  user: { id: string; factors?: Factor[] } | null,
) {
  if (!user || claims.sub !== user.id) return { status: "signed-out" } as const;
  if (user.id !== ownerId) return { status: "forbidden" } as const;
  const factor = user.factors?.find((item) => item.factor_type === "totp" && item.status === "verified");
  if (!factor) return { status: "enroll" } as const;
  if (claims.aal !== "aal2") return { status: "verify", factorId: factor.id } as const;
  return { status: "allowed", user } as const;
}
