"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import {
  CAPACITOR_FALLBACK_PATH,
  isCapacitorAllowedPath,
} from "./capacitorAllowedRoutes";
import { useIsCapacitorNative } from "./useIsCapacitorNative";

/**
 * In the Capacitor Android shell, keep users on auth / dashboard / admin /
 * accounting — never the public marketing pages.
 */
export default function CapacitorRouteGuard() {
  const pathname = usePathname();
  const router = useRouter();
  const native = useIsCapacitorNative();

  useEffect(() => {
    if (!native) {
      document.documentElement.classList.remove("tabloyar-cap-safe");
      return;
    }
    document.documentElement.classList.add("tabloyar-cap-safe");
  }, [native]);

  useEffect(() => {
    if (!native || !pathname) return;
    if (isCapacitorAllowedPath(pathname)) return;
    router.replace(CAPACITOR_FALLBACK_PATH);
  }, [native, pathname, router]);

  return null;
}
