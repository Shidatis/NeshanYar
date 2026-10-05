"use client";

import { IconCheck, IconClose } from "icons";
import { useMemo, useState } from "react";
import type { Key } from "react-aria-components";
import Badge from "st/components/Badge";
import Button from "st/components/Button";
import {
  ChildLayerPanel,
  openChildLayerPage,
  useIsChildLayerMobile,
} from "st/components/DashboardChildLayer";
import {
  TableResponsiveOffline,
  type Column,
  type MobileCardConfig,
} from "st/components/Table";
import { SendApi } from "st/constants/api";
import { useApiMutation } from "st/hooks/useApi";
import { e2p } from "st/utils/parser";
import ListToolbar, { ALL_FILTER_ID } from "./components/ListToolbar";
import { useSyncActiveWorkspace, useWorkspaces } from "./useWorkspaceApi";
import {
  INVITATION_STATUS_META,
  sortByCreatedAt,
  type InvitationRow,
  type InvitationStatus,
  type ListSort,
} from "./workspace.types";

const STATUS_FILTER_TITLE = "وضعیت: همه موارد";
const STATUS_FILTER_ITEMS = [
  { id: ALL_FILTER_ID, label: STATUS_FILTER_TITLE },
  ...(Object.keys(INVITATION_STATUS_META) as InvitationStatus[]).map(
    (status) => ({
      id: status,
      label: INVITATION_STATUS_META[status].label,
    }),
  ),
];

const StatusBadge = ({ status }: { status: InvitationStatus }) => {
  const meta = INVITATION_STATUS_META[status];
  return (
    <Badge variant="outlined" size="sm" color={meta.color}>
      {meta.label}
    </Badge>
  );
};

type MyInvitationsProps = {
  onClose: () => void;
  onCloseAll: () => void;
};

/** Invitations sent to the current user — full layer. */
const MyInvitations = ({ onClose, onCloseAll }: MyInvitationsProps) => {
  const isMobile = useIsChildLayerMobile();
  const syncActiveWorkspace = useSyncActiveWorkspace();

  const [search, setSearch] = useState<string | undefined>();
  const [statusFilter, setStatusFilter] = useState<Key>(ALL_FILTER_ID);
  const [sort, setSort] = useState<ListSort>("newest");
  const [pendingId, setPendingId] = useState<string | null>(null);

  const { invitations, isLoading, isError, refetch } = useWorkspaces();
  const pendingCount = invitations.filter(
    (invitation) => invitation.status === "pending",
  ).length;

  const rows = useMemo(() => {
    const query = search?.trim() ?? "";
    const filtered = invitations.filter((invitation) => {
      if (statusFilter !== ALL_FILTER_ID && invitation.status !== statusFilter)
        return false;
      if (!query) return true;
      return (
        invitation.inviterName.includes(query) ||
        invitation.inviterPhone.includes(query) ||
        invitation.workspaceName.includes(query)
      );
    });
    return sortByCreatedAt(filtered, sort);
  }, [invitations, search, sort, statusFilter]);

  const accept = useApiMutation({
    url: "",
    method: "POST",
    successMessage: "دعوت با موفقیت پذیرفته شد",
    onSuccess: () => {
      setPendingId(null);
      void syncActiveWorkspace();
    },
    onError: () => setPendingId(null),
  });

  const reject = useApiMutation({
    url: "",
    method: "POST",
    successMessage: "دعوت رد شد",
    onSuccess: () => {
      setPendingId(null);
      void refetch();
    },
    onError: () => setPendingId(null),
  });

  const handleAccept = (row: InvitationRow) => {
    setPendingId(row.id);
    accept.mutate(undefined, SendApi.acceptWorkspaceInvitation(row.id));
  };

  const handleReject = (row: InvitationRow) => {
    setPendingId(row.id);
    reject.mutate(undefined, SendApi.rejectWorkspaceInvitation(row.id));
  };

  const isBusy = (row: InvitationRow) =>
    pendingId === row.id && (accept.isPending || reject.isPending);

  const columns: Column<InvitationRow>[] = [
    {
      field: "inviterName",
      title: "دعوت کننده",
      hasFullSize: true,
      render: ({ rowData }) => (
        <span className="text-font-brand truncate">
          {rowData.inviterName || "—"}
        </span>
      ),
    },
    {
      field: "inviterPhone",
      title: "شماره تماس",
      render: ({ rowData }) => (
        <span className="text-font-brand">{rowData.inviterPhone || "—"}</span>
      ),
    },
    {
      field: "workspaceName",
      title: "عنوان میزکار",
      render: ({ rowData }) => rowData.workspaceName || "—",
    },
    {
      field: "status",
      title: "وضعیت",
      hasFullSize: true,
      render: ({ rowData }) => <StatusBadge status={rowData.status} />,
    },
    {
      field: "ac",
      title: "عملیات",
      width: 120,
      hasFullSize: true,
      render: ({ rowData }) => {
        const isPendingRow = rowData.status === "pending";
        return (
          <div className="gap-8x flex items-center">
            <Button
              color="success"
              variant="outlined"
              size="md"
              iconOnly
              icon={<IconCheck />}
              aria-label="پذیرفتن دعوت"
              isDisabled={!isPendingRow || isBusy(rowData)}
              onPress={() => handleAccept(rowData)}
            />
            <Button
              color="error"
              variant="outlined"
              size="md"
              iconOnly
              icon={<IconClose />}
              aria-label="رد دعوت"
              isDisabled={!isPendingRow || isBusy(rowData)}
              onPress={() => handleReject(rowData)}
            />
          </div>
        );
      },
    },
  ];

  const mobileCard: MobileCardConfig<InvitationRow> = {
    badge: (row) => <StatusBadge status={row.status} />,
    title: {
      render: ({ rowData }) => `نام کاربر: ${rowData.inviterName || "—"}`,
    },
    subtitle: {
      label: "شماره تماس",
      field: "inviterPhone",
    },
    summary: [
      {
        label: "عنوان میزکار",
        field: "workspaceName",
        cols: 2,
        render: ({ rowData }) => rowData.workspaceName || "—",
      },
    ],
    footer: ({ rowData }) => {
      const isPendingRow = rowData.status === "pending";
      return (
        <div className="gap-8x flex">
          <Button
            color="error"
            variant="outlined"
            className="flex-1"
            isDisabled={!isPendingRow || isBusy(rowData)}
            onPress={() => handleReject(rowData)}
          >
            رد دعوت
          </Button>
          <Button
            color="success"
            className="flex-1"
            isDisabled={!isPendingRow || isBusy(rowData)}
            onPress={() => handleAccept(rowData)}
          >
            پذیرفتن دعوت
          </Button>
        </div>
      );
    },
  };

  const hasFilter = !!search?.trim() || statusFilter !== ALL_FILTER_ID;

  return (
    <ChildLayerPanel
      title="دعوت‌های من"
      subtitle={`${e2p(String(pendingCount))} دعوت به میزکار دارید.`}
      onDismiss={onCloseAll}
      backLabel="بازگشت به مدیریت میزکارها"
      onBack={onClose}
      footer={
        isMobile ? undefined : (
          <Button color="ghost" className="w-full" onPress={onClose}>
            بازگشت
          </Button>
        )
      }
    >
      <ListToolbar
        search={search}
        onSearchChange={setSearch}
        filterTitle={STATUS_FILTER_TITLE}
        filterItems={STATUS_FILTER_ITEMS}
        filterValue={statusFilter}
        onFilterChange={setStatusFilter}
        sort={sort}
        onSortChange={setSort}
      />

      <TableResponsiveOffline
        columns={columns}
        data={rows}
        rowKey="id"
        className="min-w-0"
        isLoading={isLoading}
        isError={isError}
        onRefetch={() => void refetch()}
        hasFilter={hasFilter}
        filteredEmptyTitle="دعوتی یافت نشد"
        emptyState={{
          title: "دعوتی ندارید",
          subtitle: "دعوت‌های میزکار برای شما اینجا نمایش داده می‌شوند.",
        }}
        mobile={mobileCard}
      />
    </ChildLayerPanel>
  );
};

export default MyInvitations;

/** Opens "My invitations" (full layer). */
export function openMyInvitations() {
  openChildLayerPage({
    id: "workspace-my-invitations",
    size: "lg",
    title: "دعوت‌های من",
    render: ({ close, closeAll }) => (
      <MyInvitations onClose={close} onCloseAll={closeAll} />
    ),
  });
}
