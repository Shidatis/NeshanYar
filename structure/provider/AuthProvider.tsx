"use client";

import { useEffect } from "react";
import { AUTH_CONFIG } from "st/constants/auth";
import { api } from "st/lib/api";
import { getAuthStrategy } from "st/lib/auth";
import { useUserStore, type User } from "st/store/user";

export async function refreshAuthUser() {
  const { setUser, clearUser, setAuthStatus } = useUserStore.getState();

  if (!AUTH_CONFIG.meUrl) {
    setAuthStatus("unauthenticated");
    return null;
  }

  try {
    const data = await api<{ data: User }>(AUTH_CONFIG.meUrl, {
      method: "GET",
    });
    setUser(data.data);
    return data.data;
  } catch (error: unknown) {
    const status = (error as { status?: number })?.status;
    if (status === 401 || status === 403) {
      clearUser();
    } else {
      setAuthStatus("unauthenticated");
    }
    throw error;
  }
}

let bootstrapPromise: Promise<void> | null = null;

function bootstrapAuthSession() {
  if (bootstrapPromise) return bootstrapPromise;

  const { setUser, clearUser, setAuthStatus } = useUserStore.getState();
  setAuthStatus("checking");

  bootstrapPromise = getAuthStrategy()
    .bootstrapSession({
      meUrl: AUTH_CONFIG.meUrl,
      setUser,
      clearUser,
      setAuthStatus,
      fetchMe: (url) => api<{ data: User }>(url, { method: "GET" }),
    })
    .catch(() => {
      useUserStore.getState().setAuthStatus("unauthenticated");
    })
    .finally(() => {
      bootstrapPromise = null;
    });

  return bootstrapPromise;
}

export default function AuthProvider() {
  useEffect(() => {
    void bootstrapAuthSession();
  }, []);

  return null;
}
