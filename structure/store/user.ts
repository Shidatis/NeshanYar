import { create } from "zustand";
import { AUTH_CONFIG } from "st/constants/auth";
import {
  clearAuthTokens,
  getAccessToken,
  getRefreshToken,
  setAuthTokens,
} from "st/lib/auth-token";

export const WORKSPACE_ROLES = [
  "manager",
  "salesperson",
  "producer",
  "accountant",
] as const;

export type WorkspaceRole = (typeof WORKSPACE_ROLES)[number];

export interface ActiveWorkspace {
  id: string;
  name: string;
  role: WorkspaceRole;
  isOwner: boolean;
  followUpHours: number;
  actionReminderMinutes: number;
}

export interface UserProgress {
  hasCustomer: boolean;
  hasSalesOpportunity: boolean;
}

export type UserProgressKey = keyof UserProgress;

export type UserRole = "user" | "admin" | "salesperson";

export const ADMIN_USER_ROLES = [
  "admin",
] as const satisfies readonly UserRole[];

export const SURVEY_USER_ROLES = [
  "admin",
  "salesperson",
] as const satisfies readonly UserRole[];

const EMPTY_PROGRESS: UserProgress = {
  hasCustomer: false,
  hasSalesOpportunity: false,
};

export interface RecentActivity {
  title: string;
  createdAt: string;
}
export interface User {
  id: string;
  role: UserRole;
  fullName: string;
  phone: string;
  companyName: string;
  activeWorkspace: ActiveWorkspace | null;
  needsWorkspaceSelection: boolean;
  progress: UserProgress;
  avatarUrl?: string;
  email?: string;
  provinceId?: number | null;
  cityId?: number | null;
  provinceName?: string | null;
  cityName?: string | null;
  address?: string | null;
  documentUrl?: string | null;
  job?: string | null;
  recentActivities?: RecentActivity[];
  unreadConversationCount?: number;
}

export interface AuthUserDto {
  id: string;
  fullName: string;
  phone: string;
  companyName?: string;
  activeWorkspace: ActiveWorkspace | null;
  needsWorkspaceSelection: boolean;
  progress?: Partial<UserProgress> | null;
  role: UserRole;
  avatarUrl?: string;
  email?: string;
  provinceId?: number | null;
  cityId?: number | null;
  provinceName?: string | null;
  cityName?: string | null;
  address?: string | null;
  documentUrl?: string | null;
  job?: string | null;
  recentActivities?: RecentActivity[];
  unreadConversationCount?: number;
}

export type AuthApiResponse = {
  data?: {
    user?: AuthUserDto;
    accessToken?: string;
    refreshToken?: string;
  } & Partial<AuthUserDto>;
  user?: AuthUserDto;
  accessToken?: string;
  refreshToken?: string;
};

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
  markProgress: (key: UserProgressKey) => void;
  adjustUnreadConversationCount: (delta: number) => void;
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

  markProgress: (key) =>
    set((state) =>
      !state.user || state.user.progress[key]
        ? state
        : {
            user: {
              ...state.user,
              progress: { ...state.user.progress, [key]: true },
            },
          },
    ),

  adjustUnreadConversationCount: (delta) =>
    set((state) => {
      if (!state.user || delta === 0) return state;
      const current = state.user.unreadConversationCount ?? 0;
      const next = Math.max(0, current + delta);
      if (next === current) return state;
      return {
        user: {
          ...state.user,
          unreadConversationCount: next,
        },
      };
    }),
}));

export const useUserProgress = () =>
  useUserStore((state) => state.user?.progress ?? EMPTY_PROGRESS);

export const hydrateTokensFromStorage = () => {
  if (AUTH_CONFIG.mode !== "bearer") return null;

  const accessToken = getAccessToken();
  const refreshToken = getRefreshToken();
  if (!accessToken && !refreshToken) return null;

  useUserStore.setState({ accessToken, refreshToken });
  return { accessToken, refreshToken };
};

export const isLoggedIn = () => !!useUserStore.getState().user;

function toUser(dto: AuthUserDto): User {
  const activeWorkspace = dto.activeWorkspace ?? null;

  return {
    ...dto,
    id: dto.id,
    fullName: dto.fullName,
    phone: dto.phone,
    companyName: dto.companyName || activeWorkspace?.name || "",
    provinceId: dto.provinceId ?? null,
    cityId: dto.cityId ?? null,
    provinceName: dto.provinceName ?? null,
    cityName: dto.cityName ?? null,
    address: dto.address ?? null,
    documentUrl: dto.documentUrl ?? null,
    job: dto.job ?? null,
    activeWorkspace,
    needsWorkspaceSelection: dto.needsWorkspaceSelection ?? false,
    progress: {
      hasCustomer: dto.progress?.hasCustomer ?? false,
      hasSalesOpportunity: dto.progress?.hasSalesOpportunity ?? false,
    },
    recentActivities: dto.recentActivities ?? [],
    unreadConversationCount: dto.unreadConversationCount ?? 0,
  };
}

function readAuthPayload(payload: AuthApiResponse): AuthPayload | null {
  const source = payload.data ?? payload;
  const dto =
    source.user ??
    ("id" in source && source.id ? (source as AuthUserDto) : null);
  if (!dto?.id) return null;

  return {
    user: toUser(dto),
    accessToken: source.accessToken ?? payload.accessToken,
    refreshToken: source.refreshToken ?? payload.refreshToken,
  };
}

export function applyAuthResponse(
  payload: AuthApiResponse,
  rememberMe = true,
): User | null {
  const auth = readAuthPayload(payload);
  if (!auth) return null;

  useUserStore.getState().setAuth({ ...auth, rememberMe });
  return auth.user;
}
