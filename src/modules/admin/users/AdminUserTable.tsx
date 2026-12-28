"use client";

import TableMenuAction from "@/components/TableMenuAction";
import { IconUser, IconUserBlock } from "icons";
import type { ActionMenuItem } from "st/components/ActionMenu";
import Badge, { type IBadgeColor } from "st/components/Badge";
import Button from "st/components/Button";
import { Column, MobileCardConfig, TableResponsive } from "st/components/Table";
import { useModalRef } from "st/hooks/ModalRef";
import { formatNumber } from "st/utils/parser";
import BlockUserModal from "./actions/BlockUserModal";
import SubscriptionRenew from "./actions/SubscriptionRenew";
import { GetApi, SendApi } from "st/constants/api";
import { useApiMutation } from "st/hooks/useApi";
import { useRouter } from "next/navigation";
import { toJalali } from "st/utils/utils";

type AdminUserRow = {
  id: string;
  fullName: string;
  phone: string;
  email?: string;
  avatarUrl?: string;
  role: "user" | "admin";
  accountStatus: "active" | "blocked";
  workspaceCount: number;
  hasSubscription: boolean;
  planCode: "free" | "basic" | "professional" | "advanced";
  planTitle: string;
  subscriptionStartsAt?: string;
  subscriptionEndsAt?: string;
  activeSubscriptionCount: number;
  dueSoonSubscriptionCount: number;
  expiredSubscriptionCount: number;
  statusSubscription: string;
  totalPaidToman: number;
  createdAt: string;
  subscriptionBucket: "active" | "expired" | "due_soon";
};
const SUBSCRIPTION_BUCKET_META: Record<
  AdminUserRow["subscriptionBucket"],
  { label: string; color: IBadgeColor }
> = {
  active: { label: "فعال", color: "success" },
  due_soon: { label: "سررسید امروز", color: "error" },
  expired: { label: "منقضی", color: "warning" },
};

const StatusBadge = ({
  status,
}: {
  status: AdminUserRow["subscriptionBucket"];
}) => {
  const meta = SUBSCRIPTION_BUCKET_META[status];
  return <Badge color={meta.color}>{meta.label}</Badge>;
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
        field: "createdAt",
        label: "تاریخ ثبت‌نام",
        hasDateFormatter: true,
        hasTime: true,
      },
      {
        field: "subscriptionStartsAt",
        label: "تاریخ شروع اشتراک",
        render: ({ rowData }) => (
          <span className="body-base text-font-brand">
            {toJalali(rowData.subscriptionStartsAt)}
          </span>
        ),
      },
      {
        field: "subscriptionEndsAt",
        label: "تاریخ پایان اشتراک",
        render: ({ rowData }) => (
          <span className="body-base text-font-brand">
            {toJalali(rowData.subscriptionEndsAt)}
          </span>
        ),
      },
      {
        type: "divider",
      },
      {
        field: "planTitle",
        label: "نوع اشتراک",
        render: ({ rowData }) => (
          <span className="body-base text-font-brand">{rowData.planTitle}</span>
        ),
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
      field: "createdAt",
      title: "تاریخ ثبت‌نام",
      hasDateFormatter: true,
      hasTime: true,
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
      field: "",
      title: "وضعیت میزکار‌ها",
      render: ({ rowData }) => (
        <div className="gap-2x px-8x flex flex-col">
          {rowData.activeSubscriptionCount > 0 && (
            <span className="body-base text-font-success">
              {rowData.activeSubscriptionCount} فعال
            </span>
          )}
          {rowData.expiredSubscriptionCount > 0 && (
            <span className="body-base text-font-warning">
              {rowData.expiredSubscriptionCount} منقضی
            </span>
          )}
          {rowData.dueSoonSubscriptionCount > 0 && (
            <span className="body-base text-font-error">
              {rowData.dueSoonSubscriptionCount} سررسید
            </span>
          )}
        </div>
      ),
    },
    {
      field: "subscriptionBucket",
      title: "وضعیت اشتراک",
      render: ({ rowData }) => (
        <StatusBadge status={rowData.subscriptionBucket} />
      ),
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
