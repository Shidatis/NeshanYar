import { create } from "zustand";
import { AUTH_CONFIG } from "st/constants/auth";
import {
  clearAuthTokens,
  getAccessToken,
  getRefreshToken,
  setAuthTokens,
} from "st/lib/auth-token";

export interface User {
  id: string;
  role: string;
  fullName: string;
  phone: string;
  companyName: string;
}

const initialUser: User | null = null;

export type AuthStatus = "checking" | "authenticated" | "unauthenticated";

export type AuthPayload = {
  user: User;
  accessToken?: string;
  refreshToken?: string;
  rememberMe?: boolean;
};

interface UserState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  authStatus: AuthStatus;
  setUser: (user: User) => void;
  setTokens: (
    accessToken: string,
    refreshToken: string,
    rememberMe?: boolean,
  ) => void;
  setAuth: (payload: AuthPayload) => void;
  clearUser: () => void;
  setAuthStatus: (status: AuthStatus) => void;
}

export const useUserStore = create<UserState>((set) => ({
  user: initialUser,
  accessToken: null,
  refreshToken: null,
  authStatus: "checking",

  setUser: (user) =>
    set({
      user,
      authStatus: "authenticated",
    }),

  setTokens: (accessToken, refreshToken, rememberMe = true) => {
    if (AUTH_CONFIG.mode === "bearer") {
      setAuthTokens(accessToken, refreshToken, rememberMe);
      set({ accessToken, refreshToken });
    }
  },

  setAuth: ({ user, accessToken, refreshToken, rememberMe = true }) => {
    if (AUTH_CONFIG.mode === "bearer" && accessToken && refreshToken) {
      setAuthTokens(accessToken, refreshToken, rememberMe);
      set({
        user,
        accessToken,
        refreshToken,
        authStatus: "authenticated",
      });
    } else {
      set({
        user,
        authStatus: "authenticated",
      });
    }
  },

  clearUser: () => {
    if (AUTH_CONFIG.mode === "bearer") {
      clearAuthTokens();
    }
    set({
      user: null,
      accessToken: null,
      refreshToken: null,
      authStatus: "unauthenticated",
    });
  },

  setAuthStatus: (authStatus) =>
    set({
      authStatus,
    }),
}));

export const hydrateTokensFromStorage = () => {
  if (AUTH_CONFIG.mode !== "bearer") return null;

  const accessToken = getAccessToken();
  const refreshToken = getRefreshToken();
  if (!accessToken && !refreshToken) return null;

  useUserStore.setState({ accessToken, refreshToken });
  return { accessToken, refreshToken };
};

export const isLoggedIn = () => !!useUserStore.getState().user;

function toUser(value: unknown): User | null {
  if (!value || typeof value !== "object") return null;

  const record = value as Record<string, unknown>;
  const { id, role } = record;
  if (
    (typeof id !== "string" && typeof id !== "number") ||
    typeof role !== "string"
  ) {
    return null;
  }

  const readString = (value: unknown) =>
    typeof value === "string" ? value : "";

  return {
    id: String(id),
    role,
    fullName: readString(record.fullName),
    phone: readString(record.phone),
    companyName: readString(record.companyName),
  };
}

function readAuthPayload(payload: unknown): AuthPayload | null {
  if (!payload || typeof payload !== "object") return null;

  const root = payload as Record<string, unknown>;
  const source =
    root.data && typeof root.data === "object"
      ? (root.data as Record<string, unknown>)
      : root;

  const user = toUser(source.user) ?? toUser(source);
  if (!user) return null;

  return {
    user,
    accessToken:
      typeof source.accessToken === "string" ? source.accessToken : undefined,
    refreshToken:
      typeof source.refreshToken === "string" ? source.refreshToken : undefined,
  };
}

/** Persist a login or register-verify response. Returns null when no user is present. */
export function applyAuthResponse(
  payload: unknown,
  rememberMe = true,
): User | null {
  const auth = readAuthPayload(payload);
  if (!auth) return null;

  useUserStore.getState().setAuth({ ...auth, rememberMe });
  return auth.user;
}
