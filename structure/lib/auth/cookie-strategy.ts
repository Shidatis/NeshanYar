import type {
  AuthStrategy,
  BootstrapSessionContext,
  RequestAuthOptions,
  UnauthorizedContext,
} from "./strategy";

function redirectToLogin() {
  if (typeof window === "undefined") return;

  const pathname = window.location.pathname;
  const isAuthRoute =
    pathname.includes("/login") || pathname.includes("/sign-up");

  if (isAuthRoute) return;

  const isAdminOrDashboardRoute =
    pathname.includes("/admin") || pathname.includes("/dashboard");

  if (isAdminOrDashboardRoute) {
    window.location.href = `/login?redirect=${encodeURIComponent(pathname)}`;
  }
}

export const cookieStrategy: AuthStrategy = {
  getRequestAuth({ 
    // skipAuth ,
     isExternalUrl }: RequestAuthOptions = {}) {
    return {
      headers: {},
      credentials: isExternalUrl ? "same-origin" : "include",
    };
  },

  async handleUnauthorized({
    isExternalUrl,
  }: UnauthorizedContext): Promise<"retry" | "fail" | "ignore"> {
    if (typeof window === "undefined") return "ignore";

    const pathname = window.location.pathname;
    const isAdminOrDashboardRoute =
      pathname.includes("/admin") || pathname.includes("/dashboard");

    if (isAdminOrDashboardRoute && !isExternalUrl) {
      redirectToLogin();
      return "fail";
    }

    return "ignore";
  },

  async bootstrapSession({
    meUrl,
    setUser,
    clearUser,
    setAuthStatus,
    fetchMe,
  }: BootstrapSessionContext) {
    if (!meUrl) {
      setAuthStatus("unauthenticated");
      return;
    }

    try {
      const data = await fetchMe(meUrl);
      setUser(data.data);
    } catch (error: unknown) {
      const status = (error as { status?: number })?.status;
      if (status === 401 || status === 403) {
        clearUser();
      } else {
        setAuthStatus("unauthenticated");
      }
    }
  },

  onClearSession() {
    // Cookie session is cleared server-side on logout.
  },

  onSetTokens() {
    // No client-side token storage in cookie mode.
  },

  hydrateTokensFromStorage() {
    return null;
  },
};
