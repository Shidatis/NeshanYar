"use client";

import TableMenuAction from "@/components/TableMenuAction";
import { IconUser, IconUserBlock } from "icons";
import type { ActionMenuItem } from "st/components/ActionMenu";
import Button from "st/components/Button";
import { Column, MobileCardConfig, TableResponsive } from "st/components/Table";
import { useModalRef } from "st/hooks/ModalRef";
import { formatNumber } from "st/utils/parser";
import BlockUserModal from "./actions/BlockUserModal";
import SubscriptionRenew from "./actions/SubscriptionRenew";
import { GetApi, SendApi } from "st/constants/api";
import { useApiMutation } from "st/hooks/useApi";
import { useRouter } from "next/navigation";

type AdminUserRow = {
  id: string;
  accountStatus?: string;
  fullName?: string;
  phone?: string;
  workspaceCount?: number;
  statusWorkspace?: string;
  statusSubscription?: string;
  totalPaidToman?: number;
};

const AdminUserTable = () => {
  const { mutate: unblockUser } = useApiMutation({
    url: "",
    method: "POST",
    invalidateQueries: [GetApi.adminUsers.key],
  });
  const blockUserRef = useModalRef();
  const renewSubscriptionRef = useModalRef();
  const router = useRouter();
  const rowActions = (row: AdminUserRow): ActionMenuItem[] => {
    const actions: ActionMenuItem[] = [
      {
        id: "view",
        label: "مشاهده جزئیات",
        onAction: () => {
          router.push(`/admin/users/${row.id}`);
        },
      },
      {
        id: "extendSubscription",
        label: "تمدید اشتراک کاربر",
        onAction: () => renewSubscriptionRef.current.open({ id: row.id }),
      },
    ];

    if (row.accountStatus === "active") {
      actions.push({
        id: "block",
        label: "مسدودسازی کاربر",
        tone: "danger",
        icon: IconUserBlock,
        onAction: () => blockUserRef.current.open({ id: row.id }),
      });
    } else {
      actions.push({
        id: "unblock",
        label: "رفع مسدودی کاربر",
        tone: "success",
        icon: IconUser,
        onAction: () =>
          unblockUser(undefined, SendApi.adminUnblockUser(row.id)),
      });
    }

    return actions;
  };

  const mobileCard: MobileCardConfig<AdminUserRow> = {
    title: {
      field: "fullName",
    },
    subtitle: {
      field: "phone",
      label: "شماره تماس",
    },
    summary: [
      {
        field: "workspaceCount",
        label: "تعداد میزکار",
        render: ({ rowData }) => (
          <span className="body-base text-font-brand">
            {rowData.workspaceCount} میزکار
          </span>
        ),
      },
      {
        field: "statusWorkspace",
        label: "وضعیت میزکار‌ها",
      },
      {
        type: "divider",
      },
      {
        field: "statusSubscription",
        label: "وضعیت اشتراک",
      },
      {
        field: "totalPaidToman",
        label: "مبلغ پرداخت‌شده",
        render: ({ rowData }) => (
          <span className="body-base text-font-brand">
            {formatNumber(rowData.totalPaidToman)} تومان
          </span>
        ),
      },
    ],
    footer: ({ rowData }) => (
      <div className="gap-8x flex flex-col">
        {rowActions(rowData).map((action) => (
          <Button
            key={action.id}
            variant="outlined"
            color={
              action.tone === "danger"
                ? "error"
                : action.tone === "success"
                  ? "success"
                  : "ghost"
            }
            className="w-full"
            onPress={action.onAction}
          >
            {action.label}
          </Button>
        ))}
      </div>
    ),
  };

  const columns: Column<AdminUserRow>[] = [
    {
      field: "fullName",
      title: "نام کاربر",
    },
    {
      field: "phone",
      title: "شماره تماس",
    },
    {
      field: "workspaceCount",
      title: "تعداد میزکار",
      render: ({ rowData }) => (
        <span className="body-base text-font-brand">
          {rowData.workspaceCount} میزکار
        </span>
      ),
    },
    {
      field: "workspaceCount",
      title: "وضعیت میزکار‌ها",
    },
    {
      field: "StatusSubscription",
      title: "وضعیت اشتراک",
      responsive: { hideBelow: "lg" },
    },
    {
      field: "totalPaidToman",
      title: "مبلغ پرداخت‌شده",
      responsive: { hideBelow: "lg" },
      render: ({ rowData }) => (
        <span className="body-base text-font-brand">
          {formatNumber(rowData.totalPaidToman)} تومان
        </span>
      ),
    },
    {
      field: "ac",
      title: "عملیات",
      render: ({ rowData }) => (
        <TableMenuAction items={rowActions(rowData)} ariaLabel="عملیات کاربر" />
      ),
      width: 100,
    },
  ];

  return (
    <>
      <TableResponsive columns={columns} mobile={mobileCard} />
      <BlockUserModal ref={blockUserRef} />
      <SubscriptionRenew ref={renewSubscriptionRef} />
    </>
  );
};

export default AdminUserTable;
