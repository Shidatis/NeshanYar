"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { evaluateAccess } from "st/access";
import { ACCESS_CONFIG } from "st/constants/access";
import {
  ADMIN_USER_ROLES,
  useUserStore,
  type UserRole,
} from "st/store/user";
import TruckLoader from "st/components/TruckLoader";

export const ADMIN_ROLES = ADMIN_USER_ROLES;

interface AuthGuardProps {
  children: React.ReactNode;
  roles?: readonly UserRole[];
}

export default function AuthGuard({ children, roles }: AuthGuardProps) {
  const pathname = usePathname();
  const { user, authStatus } = useUserStore();
  const isUnauthenticated = authStatus === "unauthenticated" || !user;

  const isAdminRoute = pathname?.startsWith("/admin");
  const requiredRoles = roles ?? (isAdminRoute ? ADMIN_ROLES : undefined);
  const canAccessRequiredRoles = requiredRoles
    ? evaluateAccess(ACCESS_CONFIG.resolveSubject(user), {
        roles: { any: [...requiredRoles] },
      })
    : true;

  useEffect(() => {
    if (authStatus === "checking") return;

    if (isUnauthenticated) {
      const search = window.location.search;
      window.location.href = `/login?redirect=${encodeURIComponent(`${pathname}${search}`)}`;
      return;
    }

    if (requiredRoles && !canAccessRequiredRoles) {
      window.location.href = "/dashboard";
    }
  }, [
    authStatus,
    pathname,
    requiredRoles,
    canAccessRequiredRoles,
    isUnauthenticated,
  ]);

  if (authStatus === "checking") {
    return <TruckLoader fullPage />;
  }

  if (isUnauthenticated) {
    return null;
  }

  if (requiredRoles && !canAccessRequiredRoles) {
    return null;
  }

  return <>{children}</>;
}
