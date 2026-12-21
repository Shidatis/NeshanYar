import { ADMIN_USER_ROLES, type User } from "st/store/user";

export const WORKSPACES_ROUTE = "/dashboard/workspaces";
export const WORKSPACE_INVITATION_PARAM = "invitationId";

export function canAccessAdminPanel(role: User["role"] | undefined): boolean {
  if (!role) return false;
  return (ADMIN_USER_ROLES as readonly string[]).includes(role);
}

export function needsWorkspaceChoice(user: User | null | undefined): boolean {
  if (!user) return false;
  return !user.activeWorkspace || user.needsWorkspaceSelection;
}

export function isWorkspaceSelectionPath(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  return (
    pathname === WORKSPACES_ROUTE ||
    pathname.startsWith(`${WORKSPACES_ROUTE}/`)
  );
}

function isSafeInternalRedirect(
  user: User,
  requested: string | null | undefined,
): requested is string {
  if (!requested || !requested.startsWith("/") || requested.startsWith("//")) {
    return false;
  }

  if (
    requested.startsWith("/login") ||
    requested.startsWith("/sign-up") ||
    requested.startsWith("/forget-password")
  ) {
    return false;
  }

  if (requested.startsWith("/admin") && !canAccessAdminPanel(user.role)) {
    return false;
  }

  return true;
}

function workspacesUrlFromReturn(returnTo: string): string {
  const queryIndex = returnTo.indexOf("?");
  const query = queryIndex >= 0 ? returnTo.slice(queryIndex + 1) : "";
  const invitationId = new URLSearchParams(query)
    .get(WORKSPACE_INVITATION_PARAM)
    ?.trim();

  if (!invitationId) return WORKSPACES_ROUTE;

  return `${WORKSPACES_ROUTE}?${WORKSPACE_INVITATION_PARAM}=${encodeURIComponent(invitationId)}`;
}

export function buildWorkspacesRedirectUrl(
  returnTo: string | null | undefined,
): string {
  if (!returnTo || !returnTo.startsWith("/") || returnTo.startsWith("//")) {
    return WORKSPACES_ROUTE;
  }

  if (isWorkspaceSelectionPath(returnTo.split("?")[0])) {
    return workspacesUrlFromReturn(returnTo);
  }

  return `${WORKSPACES_ROUTE}?redirect=${encodeURIComponent(returnTo)}`;
}

/** Default landing after login when no usable ?redirect= is present. */
export function getAuthRedirect(user: User): string {
  if (needsWorkspaceChoice(user)) {
    return WORKSPACES_ROUTE;
  }
  return "/dashboard";
}

/**
 * Pick a single post-login destination.
 * When the user must choose a workspace, sends them to /dashboard/workspaces
 * while preserving the requested ?redirect= (including its query params).
 */
export function resolvePostLoginRedirect(
  user: User,
  requested: string | null | undefined,
): string {
  if (needsWorkspaceChoice(user)) {
    if (isSafeInternalRedirect(user, requested)) {
      return buildWorkspacesRedirectUrl(requested);
    }
    return WORKSPACES_ROUTE;
  }

  if (isSafeInternalRedirect(user, requested)) {
    return requested;
  }

  return "/dashboard";
}

/**
 * Destination after selecting a workspace on /dashboard/workspaces.
 * Honors ?redirect= (with its query params) when safe and not pointing back to workspaces.
 */
export function resolveWorkspaceReturnRedirect(
  user: User | null,
  requested: string | null | undefined,
): string {
  if (
    user &&
    isSafeInternalRedirect(user, requested) &&
    !isWorkspaceSelectionPath(requested.split("?")[0])
  ) {
    return requested;
  }
  return "/dashboard";
}
