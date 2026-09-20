import type { AuthStatus } from "st/store/user";

export type RequestAuthOptions = {
  skipAuth?: boolean;
  isExternalUrl?: boolean;
};

export type RequestAuthResult = {
  headers: HeadersInit;
  credentials: RequestCredentials;
};

export type UnauthorizedContext = {
  url: string;
  skipRefresh?: boolean;
  isExternalUrl?: boolean;
};

export type BootstrapSessionContext = {
  meUrl: string;
  setUser: (user: unknown) => void;
  clearUser: () => void;
  setAuthStatus: (status: AuthStatus) => void;
  fetchMe: (url: string) => Promise<{ data: unknown }>;
};

export type AuthStrategy = {
  getRequestAuth: (options?: RequestAuthOptions) => RequestAuthResult;
  handleUnauthorized: (
    ctx: UnauthorizedContext,
  ) => Promise<"retry" | "fail" | "ignore">;
  bootstrapSession: (ctx: BootstrapSessionContext) => Promise<void>;
  onClearSession: () => void;
  onSetTokens: (
    accessToken: string,
    refreshToken: string,
    rememberMe?: boolean,
  ) => void;
  hydrateTokensFromStorage: () => {
    accessToken: string | null;
    refreshToken: string | null;
  } | null;
};
