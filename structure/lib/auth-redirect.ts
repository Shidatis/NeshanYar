import type { User } from "st/store/user";

const ADMIN_ROLES = ["ADMIN", "SUPER_ADMIN"] as const;

export function canAccessAdminPanel(role: User["role"] | undefined): boolean {
  if (!role) return false;
  return (ADMIN_ROLES as readonly string[]).includes(role);
}

/** Default landing after login when no usable ?redirect= is present. */
export function getAuthRedirect(_user: User): string {
  return "/dashboard";
}

/**
 * Pick a single post-login destination.
 * Honors ?redirect= only when the user is allowed to open that path.
 */
export function resolvePostLoginRedirect(
  user: User,
  requested: string | null | undefined,
): string {
  const fallback = getAuthRedirect(user);

  if (!requested || !requested.startsWith("/")) return fallback;

  if (
    requested.startsWith("/login") ||
    requested.startsWith("/sign-up") ||
    requested.startsWith("/forget-password")
  ) {
    return fallback;
  }

  if (requested.startsWith("/admin") && !canAccessAdminPanel(user.role)) {
    return fallback;
  }

  return requested;
}
