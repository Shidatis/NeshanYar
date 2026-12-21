import { AUTH_CONFIG } from "st/constants/auth";
// import { SendApi } from "st/constants/api";
import {
  clearAuthTokens,
  getAccessToken,
  getRefreshToken,
  hasRememberedSession,
  setAuthTokens,
} from "st/lib/auth-token";
import { useUserStore } from "st/store/user";
import type {
  AuthStrategy,
  BootstrapSessionContext,
  RequestAuthOptions,
  UnauthorizedContext,
} from "./strategy";

type RefreshTokens = {
  accessToken: string;
  refreshToken: string;
};

let refreshPromise: Promise<boolean> | null = null;

const AUTH_PUBLIC_PATHS = [AUTH_CONFIG.refreshUrl].filter(Boolean);

function isAuthPublicUrl(url: string): boolean {
  return AUTH_PUBLIC_PATHS.some((path) => path && url.includes(path));
}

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

function handleAuthFailure() {
  useUserStore.getState().clearUser();
  redirectToLogin();
}

async function refreshAccessToken(): Promise<boolean> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    const refreshToken = getRefreshToken();
    if (!refreshToken) return false;

    const refreshUrl = AUTH_CONFIG.refreshUrl;
    //  || SendApi.authRefresh
    if (!refreshUrl) return false;

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}${refreshUrl}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken }),
        },
      );

      if (!response.ok) return false;

      const json = (await response.json()) as
        | RefreshTokens
        | { data: RefreshTokens };

      const tokens =
        "data" in json && json.data ? json.data : (json as RefreshTokens);

      if (!tokens?.accessToken || !tokens?.refreshToken) return false;

      const rememberMe = hasRememberedSession();
      setAuthTokens(tokens.accessToken, tokens.refreshToken, rememberMe);
      useUserStore.setState({
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
      });

      return true;
    } catch {
      return false;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

export const bearerStrategy: AuthStrategy = {
  getRequestAuth({ skipAuth, isExternalUrl }: RequestAuthOptions = {}) {
    const accessToken = !skipAuth ? getAccessToken() : null;

    return {
      headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
      credentials: isExternalUrl ? "same-origin" : "include",
    };
  },

  async handleUnauthorized({
    url,
    skipRefresh,
    isExternalUrl,
  }: UnauthorizedContext): Promise<"retry" | "fail" | "ignore"> {
    if (!skipRefresh && !isAuthPublicUrl(url) && !isExternalUrl) {
      const refreshed = await refreshAccessToken();
      if (refreshed) return "retry";
      handleAuthFailure();
      return "fail";
    }

    if (typeof window !== "undefined" && !isAuthPublicUrl(url)) {
      const pathname = window.location.pathname;
      const isAdminOrDashboardRoute =
        pathname.includes("/admin") || pathname.includes("/dashboard");

      if (isAdminOrDashboardRoute) {
        handleAuthFailure();
        return "fail";
      }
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
    const accessToken = getAccessToken();
    const refreshToken = getRefreshToken();

    useUserStore.setState({ accessToken, refreshToken });

    if (!accessToken && !refreshToken) {
      clearUser();
      return;
    }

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
    clearAuthTokens();
  },

  onSetTokens(accessToken, refreshToken, rememberMe = true) {
    setAuthTokens(accessToken, refreshToken, rememberMe);
  },

  hydrateTokensFromStorage() {
    const accessToken = getAccessToken();
    const refreshToken = getRefreshToken();
    if (!accessToken && !refreshToken) return null;

    useUserStore.setState({ accessToken, refreshToken });
    return { accessToken, refreshToken };
  },
};
