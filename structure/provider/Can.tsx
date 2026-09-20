"use client";

import { notFound } from "next/navigation";
import type { AccessRule } from "st/access";
import { usePermission } from "st/hooks/usePermission";

type Props = {
  access: AccessRule;
  children: React.ReactNode;
  fallback?: React.ReactNode;
  Null?: boolean;
};

export function Can({ access, children, fallback, Null }: Props) {
  const { canAccess } = usePermission();

  if (!canAccess(access)) {
    if (fallback) return <>{fallback}</>;
    if (Null) return null;
    return notFound();
  }

  return <>{children}</>;
}
