import type { IBadgeColor } from "st/components/Badge";
import type { ComboOption } from "st/components/Form/Combobox/Combobox";
import { WORKSPACE_ROLES, type WorkspaceRole } from "st/store/user";

// ------------------------------------------------------------------
// API shapes
// ------------------------------------------------------------------

export type WorkspaceListItem = {
  id: string;
  name: string;
  role: WorkspaceRole;
  isDefault: boolean;
  isActive: boolean;
};

export type InvitationStatus = "pending" | "accepted" | "rejected";

/** Invitation sent TO the current user (returned by GET /workspaces). */
export type WorkspaceInvitation = {
  id: string;
  workspaceId: string;
  workspaceName: string;
  role: WorkspaceRole;
  createdAt: string;
  /** Optional fields — not confirmed by backend yet; rendered when present. */
  status?: string;
  inviterName?: string;
  inviterPhone?: string;
  invitedBy?: { fullName?: string; name?: string; phone?: string } | null;
  workspace?: { id?: string; name?: string } | null;
};

export type WorkspacesListPayload = {
  workspaces: WorkspaceListItem[];
  invitations: WorkspaceInvitation[];
};

export type WorkspacesListResponse =
  WorkspacesListPayload | { data: WorkspacesListPayload };

/** Raw member as returned by GET /workspaces/:id/members (shape tolerant). */
export type WorkspaceMember = {
  id: string;
  userId?: string;
  fullName?: string;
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
  userId: string;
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
  inviterName: string;
  inviterPhone: string;
  role: WorkspaceRole | null;
  status: InvitationStatus;
  createdAt: string | null;
};

export type WorkspaceRef = Pick<WorkspaceListItem, "id" | "name">;

export const WORKSPACE_ROLE_LABELS: Record<WorkspaceRole, string> = {
  manager: "مدیر",
  salesperson: "فروشنده",
  producer: "تولیدکننده",
  test: "تست",
};

export const WORKSPACE_ROLE_OPTIONS: ComboOption[] = WORKSPACE_ROLES.filter(
  (role) => role !== "test",
).map((role) => ({ id: role, label: WORKSPACE_ROLE_LABELS[role] }));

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

// ------------------------------------------------------------------
// Normalizers
// ------------------------------------------------------------------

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

/** Accepts `T[]`, `{ data: T[] }`, `{ [key]: T[] }` or `{ data: { [key]: T[] } }`. */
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

/** Extracts an id from a create response (`{ id }`, `{ data: { id } }`, `{ data: { workspace: { id } } }`). */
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
  return {
    id: String(member.id ?? userId ?? ""),
    userId: String(userId ?? ""),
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
    workspaceId: String(
      invitation.workspaceId ?? invitation.workspace?.id ?? "",
    ),
    workspaceName: invitation.workspaceName ?? invitation.workspace?.name ?? "",
    inviterName:
      invitation.inviterName ??
      invitation.invitedBy?.fullName ??
      invitation.invitedBy?.name ??
      "",
    inviterPhone: invitation.inviterPhone ?? invitation.invitedBy?.phone ?? "",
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
