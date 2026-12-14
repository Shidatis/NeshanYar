"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  CAPACITOR_FALLBACK_PATH,
  isCapacitorAllowedPath,
} from "./capacitorAllowedRoutes";
import { isCapacitorNative } from "./isCapacitorNative";

/**
 * In the Capacitor Android shell, keep users on auth / dashboard / admin /
 * accounting — never the public marketing pages.
 */
export default function CapacitorRouteGuard() {
  const pathname = usePathname();
  const router = useRouter();
  const [native, setNative] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNative(isCapacitorNative());
  }, []);

  useEffect(() => {
    if (!native || !pathname) return;
    if (isCapacitorAllowedPath(pathname)) return;
    router.replace(CAPACITOR_FALLBACK_PATH);
  }, [native, pathname, router]);

  return null;
}
