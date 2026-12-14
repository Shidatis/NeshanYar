/** Paths the Android Capacitor shell is allowed to show (app is not the marketing site). */
export const CAPACITOR_ALLOWED_PATH_PREFIXES = [
  "/login",
  "/sign-up",
  "/forget-password",
  "/dashboard",
  "/admin",
  "/accounting",
] as const;

export const CAPACITOR_FALLBACK_PATH = "/login";

export function isCapacitorAllowedPath(pathname: string): boolean {
  return CAPACITOR_ALLOWED_PATH_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}
