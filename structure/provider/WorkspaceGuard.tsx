"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import TruckLoader from "st/components/TruckLoader";
import {
  buildWorkspacesRedirectUrl,
  isWorkspaceSelectionPath,
  needsWorkspaceChoice,
} from "st/lib/auth-redirect";
import { useUserStore } from "st/store/user";

interface WorkspaceGuardProps {
  children: React.ReactNode;
}

export default function WorkspaceGuard({ children }: WorkspaceGuardProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, authStatus } = useUserStore();

  const onWorkspacesPage = isWorkspaceSelectionPath(pathname);
  const mustSelectWorkspace =
    authStatus === "authenticated" && needsWorkspaceChoice(user);

  useEffect(() => {
    if (!mustSelectWorkspace || onWorkspacesPage) return;

    const search = typeof window !== "undefined" ? window.location.search : "";
    const currentUrl = `${pathname}${search}`;
    router.replace(buildWorkspacesRedirectUrl(currentUrl));
  }, [mustSelectWorkspace, onWorkspacesPage, pathname, router]);

  if (mustSelectWorkspace && !onWorkspacesPage) {
    return <TruckLoader fullPage />;
  }

  return <>{children}</>;
}
