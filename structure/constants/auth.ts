export type AuthMode = "cookie" | "bearer";

export const AUTH_CONFIG = {
  /** cookie: session via httpOnly cookie  || bearer = access+refresh tokens  */
  mode: "cookie" as AuthMode,
  /** Endpoint to fetch the current user, e.g. "/auth/me" or "/api/ApiAccount/State" */
  meUrl: "/auth/me",
  /** Refresh endpoint – only used when mode is "bearer" */
  refreshUrl: "/auth/refresh",
  /** Temporary kill-switch: keep signup code, but block access while false */
  signupEnabled: false,
} as const;
