"use client";

import { useCallback, useMemo } from "react";
import { evaluateAccess, type AccessRule } from "st/access";
import { ACCESS_CONFIG } from "st/constants/access";
import { useUserStore } from "st/store/user";

export function usePermission() {
  const user = useUserStore((state) => state.user);

  const subject = useMemo(
    () => ACCESS_CONFIG.resolveSubject(user),
    [user],
  );

  const canAccess = useCallback(
    (rule?: AccessRule | null) => evaluateAccess(subject, rule),
    [subject],
  );

  return { canAccess, subject };
}
