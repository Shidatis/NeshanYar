"use client";

import TableMenuAction from "@/components/TableMenuAction";
import { IconAdd, IconTrashBin } from "icons";
import { useMemo, useRef, useState } from "react";
import type { Key } from "react-aria-components";
import Badge from "st/components/Badge";
import Button from "st/components/Button";
import {
  ChildLayerPanel,
  openChildLayerPage,
  useIsChildLayerMobile,
} from "st/components/DashboardChildLayer";
import {
  ConfirmationModal,
  type ConfirmationModalRef,
} from "st/components/Modal";
import {
  TableResponsiveOffline,
  type Column,
  type MobileCardConfig,
} from "st/components/Table";
import { SendApi } from "st/constants/api";
import { useApiMutation } from "st/hooks/useApi";
import ListToolbar, { ALL_FILTER_ID } from "./components/ListToolbar";
import {
  useWorkspaceMembers,
  useWorkspaces,
  workspaceMembershipKeys,
} from "./useWorkspaceApi";
import {
  canManageWorkspaceMembers,
  getRoleLabel,
  INVITATION_STATUS_META,
  sortByCreatedAt,
  WORKSPACE_ROLE_OPTIONS,
  type ListSort,
  type WorkspaceMemberRow,
  type WorkspaceRef,
} from "./workspace.types";
import { openWorkspaceUserForm } from "./WorkspaceUserForm";

const ROLE_FILTER_TITLE = "نقش کاربر: همه موارد";
const ROLE_FILTER_ITEMS = [
  { id: ALL_FILTER_ID, label: ROLE_FILTER_TITLE },
  ...WORKSPACE_ROLE_OPTIONS.map((option) => ({
    id: option.id,
    label: option.label,
  })),
];

const MemberBadge = ({ row }: { row: WorkspaceMemberRow }) => {
  if (row.status) {
    const meta = INVITATION_STATUS_META[row.status];
    return (
      <Badge variant="outlined" size="sm" color={meta.color}>
        {meta.label}
      </Badge>
    );
  }
  return (
    <Badge variant="outlined" size="sm" color="neutral">
      {getRoleLabel(row.role)}
    </Badge>
  );
};

type UserManagementProps = {
  workspace: WorkspaceRef;
  onClose: () => void;
  onCloseAll: () => void;
};

/** User management — full layer (mobile in-shell / desktop host Modal). */
const UserManagement = ({
  workspace,
  onClose,
  onCloseAll,
}: UserManagementProps) => {
  const isMobile = useIsChildLayerMobile();
  const removeRef = useRef<ConfirmationModalRef>(null);

  const [search, setSearch] = useState<string | undefined>();
  const [roleFilter, setRoleFilter] = useState<Key>(ALL_FILTER_ID);
  const [sort, setSort] = useState<ListSort>("newest");
  const [memberToRemove, setMemberToRemove] =
    useState<WorkspaceMemberRow | null>(null);

  const { workspaces, isSuccess: workspacesReady } = useWorkspaces();
  const listedWorkspace = workspaces.find(
    (item) => String(item.id) === String(workspace.id),
  );
  const canManageMembers =
    workspacesReady && canManageWorkspaceMembers(listedWorkspace);

  const { members, isLoading, isError, refetch } = useWorkspaceMembers(
    workspace.id,
    { enabled: canManageMembers },
  );

  const rows = useMemo(() => {
    const query = search?.trim() ?? "";
    const filtered = members.filter((member) => {
      if (roleFilter !== ALL_FILTER_ID && member.role !== roleFilter)
        return false;
      if (!query) return true;
      return member.name.includes(query) || member.phone.includes(query);
    });
    return sortByCreatedAt(filtered, sort);
  }, [members, roleFilter, search, sort]);

  const closeRemoveModal = () => {
    setMemberToRemove(null);
    removeRef.current?.close();
  };

  const removeMember = useApiMutation({
    url: "",
    method: "DELETE",
    successMessage: "کاربر از میزکار حذف شد",
    invalidateQueries: workspaceMembershipKeys(workspace.id),
    onSuccess: closeRemoveModal,
  });

  const cancelInvitation = useApiMutation({
    url: "",
    method: "DELETE",
    successMessage: "دعوت‌نامه لغو شد",
    invalidateQueries: workspaceMembershipKeys(workspace.id),
    onSuccess: closeRemoveModal,
  });

  const openAddUser = () =>
    openWorkspaceUserForm({
      mode: "add",
      workspaceId: workspace.id,
      lockWorkspace: true,
    });

  const openEditUser = (member: WorkspaceMemberRow) =>
    openWorkspaceUserForm({
      mode: "edit",
      workspaceId: workspace.id,
      lockWorkspace: true,
      member,
    });

  const askRemove = (member: WorkspaceMemberRow) => {
    setMemberToRemove(member);
    removeRef.current?.open();
  };

  const confirmRemove = () => {
    if (memberToRemove?.invitationId) {
      cancelInvitation.mutate(
        undefined,
        SendApi.cancelWorkspaceInvitation(
          workspace.id,
          memberToRemove.invitationId,
        ),
      );
      return;
    }
    if (memberToRemove?.userId) {
      removeMember.mutate(
        undefined,
        SendApi.removeWorkspaceMember(workspace.id, memberToRemove.userId),
      );
    }
  };

  const columns: Column<WorkspaceMemberRow>[] = [
    {
      field: "name",
      title: "نام کاربر",
      hasFullSize: true,
      render: ({ rowData }) => (
        <div className="gap-8x flex min-w-0 items-center">
          <span className="text-font-brand truncate" title={rowData.name || undefined}>{rowData.name || "—"}</span>
          {rowData.status && rowData.status !== "accepted" && (
            <MemberBadge row={rowData} />
          )}
        </div>
      ),
    },
    {
      field: "phone",
      title: "شماره تماس",
      render: ({ rowData }) => (
        <span className="text-font-brand">{rowData.phone || "—"}</span>
      ),
    },
    {
      field: "role",
      title: "نقش",
      render: ({ rowData }) => getRoleLabel(rowData.role),
    },
    {
      field: "ac",
      title: "عملیات",
      width: 100,
      hasFullSize: true,
      render: ({ rowData }) => (
        <TableMenuAction
          ariaLabel="member-action"
          items={[
            ...(rowData.userId
              ? [
                  {
                    id: "edit",
                    label: "ویرایش کاربر",
                    onAction: () => openEditUser(rowData),
                  },
                ]
              : []),
            {
              id: "remove",
              label: rowData.invitationId
                ? "لغو دعوت"
                : "حذف کاربر از میزکار",
              tone: "danger",
              icon: IconTrashBin,
              isDisabled: !rowData.userId && !rowData.invitationId,
              onAction: () => askRemove(rowData),
            },
          ]}
        />
      ),
    },
  ];

  const mobileCard: MobileCardConfig<WorkspaceMemberRow> = {
    badge: (row) => <MemberBadge row={row} />,
    title: {
      render: ({ rowData }) => `نام کاربر: ${rowData.name || "—"}`,
    },
    subtitle: {
      label: "شماره تماس",
      field: "phone",
    },
    footer: ({ rowData }) => (
      <div className="gap-8x flex flex-col">
        {rowData.userId && (
          <Button
            color="ghost"
            variant="outlined"
            className="w-full"
            onPress={() => openEditUser(rowData)}
          >
            ویرایش کاربر
          </Button>
        )}
        <Button
          className="w-full"
          isDisabled={!rowData.userId && !rowData.invitationId}
          onPress={() => askRemove(rowData)}
        >
          {rowData.invitationId ? "لغو دعوت" : "حذف کاربر از میز"}
        </Button>
      </div>
    ),
  };

  const hasFilter = !!search?.trim() || roleFilter !== ALL_FILTER_ID;

  return (
    <ChildLayerPanel
      title="مدیریت کاربران"
      subtitle={`میزکار ( ${workspace.name} )`}
      onDismiss={onCloseAll}
      backLabel="بازگشت به مدیریت میزکارها"
      onBack={onClose}
      mobileTop={
        <Button color="secondary" className="w-full" onPress={openAddUser}>
          افزودن کاربر
        </Button>
      }
      footer={
        isMobile ? undefined : (
          <Button color="ghost" className="w-full" onPress={onClose}>
            لغو و بازگشت
          </Button>
        )
      }
    >
      <ListToolbar
        search={search}
        onSearchChange={setSearch}
        filterTitle={ROLE_FILTER_TITLE}
        filterItems={ROLE_FILTER_ITEMS}
        filterValue={roleFilter}
        onFilterChange={setRoleFilter}
        sort={sort}
        onSortChange={setSort}
      />

      <TableResponsiveOffline
        onRowClick={openEditUser}
        canClickRow={(row) => Boolean(row.userId)}
        columns={columns}
        data={rows}
        rowKey="id"
        className="min-w-0"
        isLoading={isLoading}
        isError={isError}
        onRefetch={() => void refetch()}
        hasFilter={hasFilter}
        filteredEmptyTitle="کاربری یافت نشد"
        emptyState={{
          title: "هنوز هیچ کاربری اضافه نشده است",
          subtitle: "از دکمه افزودن کاربر اقدام کنید.",
        }}
        mobile={mobileCard}
      />

      {!isMobile && (
        <Button
          color="secondary"
          className="w-full"
          iconLeft={<IconAdd />}
          onPress={openAddUser}
        >
          افزودن کاربر
        </Button>
      )}

      <ConfirmationModal
        ref={removeRef}
        title={
          memberToRemove?.invitationId
            ? `دعوت ( ${memberToRemove.name || memberToRemove.phone || ""} ) لغو می‌شود.`
            : `کاربر ( ${memberToRemove?.name || memberToRemove?.phone || ""} ) از میزکار حذف می‌شود.`
        }
        description={
          memberToRemove?.invitationId
            ? "با لغو دعوت، این دعوت‌نامه دیگر قابل پذیرش نخواهد بود. از انجام این عملیات اطمینان حاصل کنید."
            : "با حذف کاربر، دسترسی او به اطلاعات این میزکار قطع می‌شود. از انجام این عملیات اطمینان حاصل کنید."
        }
        confirmButtonText={
          memberToRemove?.invitationId ? "لغو دعوت" : "حذف کاربر"
        }
        isSubmiting={removeMember.isPending || cancelInvitation.isPending}
        handleSubmit={confirmRemove}
      />
    </ChildLayerPanel>
  );
};

export default UserManagement;

/** Opens User Management for a workspace (full layer). */
export function openUserManagement(workspace: WorkspaceRef) {
  openChildLayerPage({
    id: `workspace-users-${workspace.id}`,
    size: "lg",
    title: "مدیریت کاربران",
    render: ({ close, closeAll }) => (
      <UserManagement
        workspace={workspace}
        onClose={close}
        onCloseAll={closeAll}
      />
    ),
  });
}
