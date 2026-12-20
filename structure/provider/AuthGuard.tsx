"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { evaluateAccess } from "st/access";
import { ACCESS_CONFIG } from "st/constants/access";
import { ADMIN_USER_ROLES, useUserStore } from "st/store/user";
import TruckLoader from "st/components/TruckLoader";

export const ADMIN_ROLES = ADMIN_USER_ROLES;

interface AuthGuardProps {
  children: React.ReactNode;
}

export default function AuthGuard({ children }: AuthGuardProps) {
  const pathname = usePathname();
  const { user, authStatus } = useUserStore();
  const isUnauthenticated = authStatus === "unauthenticated" || !user;

  const isAdminRoute = pathname?.startsWith("/admin");
  const canAccessAdmin = evaluateAccess(ACCESS_CONFIG.resolveSubject(user), {
    roles: { any: [...ADMIN_ROLES] },
  });

  useEffect(() => {
    if (authStatus === "checking") return;

    if (isUnauthenticated) {
      const search = window.location.search;
      window.location.href = `/login?redirect=${encodeURIComponent(`${pathname}${search}`)}`;
      return;
    }

    if (isAdminRoute && !canAccessAdmin) {
      window.location.href = "/dashboard";
    }
  }, [authStatus, pathname, isAdminRoute, canAccessAdmin, isUnauthenticated]);

  if (authStatus === "checking") {
    return <TruckLoader fullPage />;
  }

  if (isUnauthenticated) {
    return null;
  }

  if (isAdminRoute && !canAccessAdmin) {
    return null;
  }

  return <>{children}</>;
}
