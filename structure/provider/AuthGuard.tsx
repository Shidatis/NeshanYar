"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { evaluateAccess } from "st/access";
import { ACCESS_CONFIG } from "st/constants/access";
import { useUserStore } from "st/store/user";
import LoadingSpinner from "st/components/LoadingSpinner";

export const ADMIN_ROLES = [
  "ADMIN",
  "SUPER_ADMIN",
  "MANAGER",
] as readonly string[];



interface AuthGuardProps {
  children: React.ReactNode;
}

export default function AuthGuard({ children }: AuthGuardProps) {
  const pathname = usePathname();
  const { user, authStatus } = useUserStore();
  const isUnauthenticated = authStatus === "unauthenticated" || !user;

  const isAdminRoute = pathname?.startsWith("/admin");
  const isUserRole = user?.role === "USER";
  const canAccessAdmin = evaluateAccess(ACCESS_CONFIG.resolveSubject(user), {
    roles: { any: ADMIN_ROLES },
  });

  useEffect(() => {
    if (authStatus === "checking") return;

    if (isUnauthenticated) {
      const loginUrl = `/login?redirect=${encodeURIComponent(pathname)}`;
      window.location.href = loginUrl;
      return;
    }

    if (isAdminRoute && isUserRole) {
      window.location.href = "/dashboard";
    }
  }, [authStatus, pathname, isAdminRoute, isUserRole, isUnauthenticated]);

  if (authStatus === "checking") {
    return <LoadingSpinner />;
  }

  if (isUnauthenticated) {
    return null;
  }

  if (isAdminRoute && !canAccessAdmin) {
    return null;
  }

  return <>{children}</>;
}
