"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import { GetApi } from "st/constants/api";
import { useApiQuery } from "st/hooks/useApi";
import { refreshAuthUser } from "st/provider/AuthProvider";
import {
  normalizeInvitation,
  normalizeMember,
  unwrapArray,
  unwrapWorkspacesList,
  type WorkspaceMember,
  type WorkspacesListResponse,
} from "./workspace.types";

/** GET /workspaces → workspaces of the current user + invitations sent to them. */
export function useWorkspaces() {
  const query = useApiQuery<WorkspacesListResponse>({
    url: GetApi.workspaces.url,
    queryKey: GetApi.workspaces.key,
  });

  const { workspaces, invitations } = useMemo(
    () => unwrapWorkspacesList(query.data),
    [query.data],
  );

  const invitationRows = useMemo(
    () => invitations.map(normalizeInvitation),
    [invitations],
  );

  return { ...query, workspaces, invitations: invitationRows };
}

/** GET /workspaces/:id/members */
export function useWorkspaceMembers(
  workspaceId: string,
  options?: { enabled?: boolean },
) {
  const enabled = (options?.enabled ?? true) && !!workspaceId;
  const query = useApiQuery<unknown>({
    url: GetApi.workspaceMembers.url(workspaceId),
    queryKey: GetApi.workspaceMembers.key(workspaceId),
    queryOptions: { enabled },
  });

  const members = useMemo(
    () =>
      unwrapArray<WorkspaceMember>(query.data, ["members", "items"]).map(
        normalizeMember,
      ),
    [query.data],
  );

  return { ...query, members };
}

/** Query keys touched by membership changes of one workspace. */
export const workspaceMembershipKeys = (workspaceId: string) =>
  [
    GetApi.workspaces.key,
    GetApi.workspaceMembers.key(workspaceId),
    GetApi.workspacesInvitations.key(workspaceId),
  ] as const;

/**
 * After the active workspace changes (select / leave / accept), refresh the
 * user store from /auth/me and refetch every query (data is workspace-scoped).
 */
export function useSyncActiveWorkspace() {
  const queryClient = useQueryClient();

  return useCallback(async () => {
    try {
      await refreshAuthUser();
    } catch {
      // refreshAuthUser already updates auth status on failure.
    }
    await queryClient.invalidateQueries();
  }, [queryClient]);
}
