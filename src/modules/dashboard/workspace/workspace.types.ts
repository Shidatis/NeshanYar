import type { IBadgeColor } from "st/components/Badge";
import type { ComboOption } from "st/components/Form/Combobox/Combobox";
import {
  WORKSPACE_ROLES,
  type ActiveWorkspace,
  type WorkspaceRole,
} from "st/store/user";

export type WorkspaceListItem = ActiveWorkspace & {
  isDefault: boolean;
  isActive: boolean;
};

/** Member management is limited to the workspace owner and manager. */
export function canManageWorkspaceMembers(
  workspace:
    | Pick<ActiveWorkspace, "role" | "isOwner">
    | null
    | undefined,
): boolean {
  if (!workspace) return false;
  return workspace.isOwner || workspace.role === "manager";
}

export type InvitationStatus = "pending" | "accepted" | "rejected";

export type WorkspaceInvitation = {
  id: string;
  workspaceId: string;
  workspaceName: string;
  role: WorkspaceRole;
  createdAt: string;
  invitedByName?: string;
  invitedByPhone?: string;
  status?: string;
};

export type WorkspacesListPayload = {
  workspaces: WorkspaceListItem[];
  invitations: WorkspaceInvitation[];
};

export type WorkspacesListResponse =
  WorkspacesListPayload | { data: WorkspacesListPayload };

/** GET /workspaces/:id/members item — members plus pending/rejected invitations. */
export type WorkspaceMember = {
  id?: string;
  userId?: string | null;
  invitationId?: string | null;
  fullName?: string | null;
  name?: string;
  phone?: string;
  role?: string;
  status?: string;
  createdAt?: string;
  joinedAt?: string;
  user?: {
    id?: string;
    fullName?: string;
    name?: string;
    phone?: string;
  } | null;
};

export type WorkspaceInvitePayload = {
  phone: string;
  role: WorkspaceRole;
};

export type CreateWorkspacePayload = {
  name: string;
  invites: WorkspaceInvitePayload[];
};

export type WorkspaceMemberRow = {
  id: string;
  userId: string | null;
  invitationId: string | null;
  name: string;
  phone: string;
  role: WorkspaceRole | null;
  status: InvitationStatus | null;
  createdAt: string | null;
};

export type InvitationRow = {
  id: string;
  workspaceId: string;
  workspaceName: string;
  invitedByName: string;
  invitedByPhone: string;
  role: WorkspaceRole | null;
  status: InvitationStatus;
  createdAt: string | null;
};

export type WorkspaceRef = Pick<WorkspaceListItem, "id" | "name">;

export const WORKSPACE_ROLE_LABELS: Record<WorkspaceRole, string> = {
  manager: "مدیر",
  salesperson: "فروشنده",
  producer: "تولیدکننده",
  accountant: "حسابدار",
};

export const WORKSPACE_ROLE_OPTIONS: ComboOption[] = WORKSPACE_ROLES.map(
  (role) => ({ id: role, label: WORKSPACE_ROLE_LABELS[role] }),
);

export const INVITATION_STATUS_META: Record<
  InvitationStatus,
  { label: string; color: IBadgeColor }
> = {
  accepted: { label: "پذیرفته شده", color: "success" },
  rejected: { label: "رد شده", color: "error" },
  pending: { label: "در انتظار", color: "info" },
};

export const getRoleLabel = (role?: string | null) =>
  (role && WORKSPACE_ROLE_LABELS[role as WorkspaceRole]) || role || "—";

export function unwrapWorkspacesList(
  response: WorkspacesListResponse | undefined,
): WorkspacesListPayload {
  if (!response) {
    return { workspaces: [], invitations: [] };
  }

  if ("workspaces" in response) {
    return {
      workspaces: response.workspaces ?? [],
      invitations: response.invitations ?? [],
    };
  }

  return {
    workspaces: response.data?.workspaces ?? [],
    invitations: response.data?.invitations ?? [],
  };
}

export function unwrapArray<T>(response: unknown, keys: string[] = []): T[] {
  if (!response) return [];
  if (Array.isArray(response)) return response as T[];
  if (typeof response !== "object") return [];

  const record = response as Record<string, unknown>;
  for (const key of keys) {
    if (Array.isArray(record[key])) return record[key] as T[];
  }
  if (record.data !== undefined) return unwrapArray<T>(record.data, keys);
  return [];
}

export function extractId(response: unknown): string | null {
  if (!response || typeof response !== "object") return null;
  const record = response as Record<string, any>;
  const id =
    record.id ??
    record.workspace?.id ??
    record.data?.id ??
    record.data?.workspace?.id;
  return id != null ? String(id) : null;
}

const isWorkspaceRole = (role: unknown): role is WorkspaceRole =>
  typeof role === "string" &&
  (WORKSPACE_ROLES as readonly string[]).includes(role);

export function normalizeInvitationStatus(
  status?: string | null,
): InvitationStatus | null {
  if (!status) return null;
  const value = status.toLowerCase();
  if (value === "accepted" || value === "active" || value === "joined")
    return "accepted";
  if (value === "rejected" || value === "declined") return "rejected";
  if (value === "pending" || value === "invited") return "pending";
  return null;
}

export function normalizeMember(member: WorkspaceMember): WorkspaceMemberRow {
  const userId = member.userId ?? member.user?.id ?? member.id;
  const invitationId =
    member.invitationId != null ? String(member.invitationId) : null;
  return {
    id: String(invitationId ?? userId ?? member.phone ?? ""),
    userId: !invitationId && userId ? String(userId) : null,
    invitationId,
    name:
      member.fullName ??
      member.name ??
      member.user?.fullName ??
      member.user?.name ??
      "",
    phone: member.phone ?? member.user?.phone ?? "",
    role: isWorkspaceRole(member.role) ? member.role : null,
    status: normalizeInvitationStatus(member.status),
    createdAt: member.createdAt ?? member.joinedAt ?? null,
  };
}

export function normalizeInvitation(
  invitation: WorkspaceInvitation,
): InvitationRow {
  return {
    id: String(invitation.id),
    workspaceId: String(invitation.workspaceId ?? ""),
    workspaceName: invitation.workspaceName ?? "",
    invitedByName: invitation?.invitedByName,
    invitedByPhone: invitation?.invitedByPhone,
    role: isWorkspaceRole(invitation.role) ? invitation.role : null,
    // GET /workspaces lists open invitations; missing status means pending.
    status: normalizeInvitationStatus(invitation.status) ?? "pending",
    createdAt: invitation.createdAt ?? null,
  };
}

export type ListSort = "newest" | "oldest";

export function sortByCreatedAt<T extends { createdAt: string | null }>(
  rows: T[],
  sort: ListSort,
): T[] {
  const time = (row: T) => (row.createdAt ? Date.parse(row.createdAt) || 0 : 0);
  return [...rows].sort((a, b) =>
    sort === "newest" ? time(b) - time(a) : time(a) - time(b),
  );
}
