"use client";

import TableMenuAction from "@/components/TableMenuAction";
import type { AdminSubscriptionRow } from "@/modules/admin/users/adminSubscriptions.types";
import SubscriptionRenew from "@/modules/admin/users/actions/SubscriptionRenew";
import type { ActionMenuItem } from "st/components/ActionMenu";
import Badge from "st/components/Badge";
import type { IBadgeColor } from "st/components/Badge";
import Button from "st/components/Button";
import {
  Column,
  MobileCardConfig,
  TableResponsiveOffline,
} from "st/components/Table";
import { useModalRef } from "st/hooks/ModalRef";
import { formatNumber } from "st/utils/parser";
import { useRouter } from "next/navigation";

const STATUS_META: Record<
  AdminSubscriptionRow["status"],
  { label: string; color: IBadgeColor }
> = {
  active: { label: "فعال", color: "success" },
  expired: { label: "منقضی شده", color: "warning" },
  pending: { label: "منتظر", color: "error" },
  due: { label: "سررسید شده", color: "warning" },
  unknown: { label: "نامشخص", color: "secondary" },
};

const statusMeta = (status?: AdminSubscriptionRow["status"]) =>
  status ? STATUS_META[status] : STATUS_META.unknown;

const planLabel = (row: AdminSubscriptionRow) => {
  if (row.planLabel?.trim()) return row.planLabel;
  if (row.months != null) return `${row.months} ماه`;
  return "—";
};

const AdminSubscriptionTable = () => {
  const router = useRouter();
  const renewSubscriptionRef = useModalRef();

  const openDetails = (row: AdminSubscriptionRow) => {
    if (!row.userId) return;
    router.push(`/admin/users/${row.userId}`);
  };

  const openRenew = (row: AdminSubscriptionRow) => {
    if (!row.userId) return;
    renewSubscriptionRef.current.open({ id: row.userId });
  };

  const rowActions = (row: AdminSubscriptionRow): ActionMenuItem[] => [
    {
      id: "view",
      label: "مشاهده جزئیات",
      isDisabled: !row.userId,
      onAction: () => openDetails(row),
    },
    {
      id: "renew",
      label: "تمدید اشتراک",
      isDisabled: !row.userId,
      onAction: () => openRenew(row),
    },
  ];

  const columns: Column<AdminSubscriptionRow>[] = [
    {
      field: "id",
      title: "شناسه اشتراک",
      responsive: { hideBelow: "lg" },
    },
    {
      field: "companyName",
      title: "مرکز",
      render: ({ rowData }) => rowData.companyName || "—",
    },
    {
      field: "ownerName",
      title: "مالک",
      render: ({ rowData }) => rowData.ownerName || "—",
    },
    {
      field: "planLabel",
      title: "اشتراک",
      render: ({ rowData }) => planLabel(rowData),
    },
    {
      field: "amountToman",
      title: "مبلغ پرداختی",
      hasSeparator: true,
      responsive: { hideBelow: "lg" },
      render: ({ rowData }) => (
        <span className="body-base text-font-brand">
          {formatNumber(rowData.amountToman ?? 0)} تومان
        </span>
      ),
    },
    {
      field: "startsAt",
      title: "تاریخ شروع",
      hasDateFormatter: true,
    },
    {
      field: "endsAt",
      title: "تاریخ پایان",
      hasDateFormatter: true,
      responsive: { hideBelow: "lg" },
    },
    {
      field: "status",
      title: "وضعیت",
      render: ({ rowData }) => {
        const meta = statusMeta(rowData.status);
        return <Badge color={meta.color}>{meta.label}</Badge>;
      },
    },
    {
      field: "ac",
      title: "عملیات",
      width: 100,
      render: ({ rowData }) => (
        <TableMenuAction items={rowActions(rowData)} ariaLabel="عملیات اشتراک" />
      ),
    },
  ];

  const mobileCard: MobileCardConfig<AdminSubscriptionRow> = {
    badge: (row) => {
      const meta = statusMeta(row.status);
      return (
        <Badge color={meta.color} className="w-full justify-center">
          {meta.label}
        </Badge>
      );
    },
    title: {
      field: "ownerName",
      render: ({ rowData }) => rowData.ownerName || "—",
    },
    subtitle: {
      field: "ownerPhone",
      render: ({ rowData }) =>
        rowData.ownerPhone?.trim() || rowData.companyName || "—",
    },
    summary: [
      {
        field: "planLabel",
        label: "اشتراک",
        render: ({ rowData }) => planLabel(rowData),
      },
      {
        field: "amountToman",
        label: "مبلغ پرداختی",
        render: ({ rowData }) => (
          <span className="body-base text-font-brand">
            {formatNumber(rowData.amountToman ?? 0)} تومان
          </span>
        ),
      },
      {
        field: "startsAt",
        label: "تاریخ شروع",
        hasDateFormatter: true,
      },
      {
        field: "endsAt",
        label: "تاریخ پایان",
        hasDateFormatter: true,
      },
      {
        type: "custom",
        render: ({ rowData }) => (
          <div className="gap-8x flex flex-col">
            {rowActions(rowData).map((action) => (
              <Button
                key={action.id}
                variant="outlined"
                className="w-full"
                isDisabled={action.isDisabled}
                onPress={action.onAction}
              >
                {action.label}
              </Button>
            ))}
          </div>
        ),
      },
    ],
  };

  return (
    <>
      <TableResponsiveOffline
        columns={columns}
        mobile={mobileCard}
        data={[]}
        hasPagination={false}
        emptyState={{
          title: "اشتراکی ثبت نشده است",
          subtitle: "لیست اشتراک‌ها به‌زودی از طریق API اینجا نمایش داده می‌شود.",
        }}
      />
      <SubscriptionRenew ref={renewSubscriptionRef} />
    </>
  );
};

export default AdminSubscriptionTable;
