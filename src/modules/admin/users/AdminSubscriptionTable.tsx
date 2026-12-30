"use client";

import TableMenuAction from "@/components/TableMenuAction";
import type {
  AdminSubscriptionBucket,
  AdminSubscriptionRow,
} from "@/modules/admin/users/adminSubscriptions.types";
import GrantSubscriptionModal from "@/modules/admin/users/actions/GrantSubscriptionModal";
import SubscriptionRenew from "@/modules/admin/users/actions/SubscriptionRenew";
import type { ActionMenuItem } from "st/components/ActionMenu";
import Badge from "st/components/Badge";
import type { IBadgeColor } from "st/components/Badge";
import Button from "st/components/Button";
import {
  Column,
  MobileCardConfig,
  TableResponsive,
} from "st/components/Table";
import { useModalRef } from "st/hooks/ModalRef";
import { formatNumber } from "st/utils/parser";
import { useRouter } from "next/navigation";

const BUCKET_META: Record<
  AdminSubscriptionBucket,
  { label: string; color: IBadgeColor }
> = {
  active: { label: "فعال", color: "success" },
  due_soon: { label: "سررسید", color: "warning" },
  expired: { label: "منقضی", color: "error" },
};

const bucketMeta = (bucket?: AdminSubscriptionBucket) =>
  bucket && BUCKET_META[bucket]
    ? BUCKET_META[bucket]
    : { label: "نامشخص", color: "secondary" as IBadgeColor };

const planLabel = (row: AdminSubscriptionRow) => {
  if (row.planTitle?.trim()) return row.planTitle;
  if (row.months != null) return `${row.months} ماه`;
  return "—";
};

const canGrantSubscription = (row: AdminSubscriptionRow) =>
  row.bucket === "expired" || row.bucket === "due_soon";

const AdminSubscriptionTable = () => {
  const router = useRouter();
  const renewSubscriptionRef = useModalRef();
  const grantSubscriptionRef = useModalRef();

  const openDetails = (row: AdminSubscriptionRow) => {
    if (!row.ownerUserId) return;
    router.push(`/admin/users/${row.ownerUserId}`);
  };

  const openRenew = (row: AdminSubscriptionRow) => {
    if (!row.ownerUserId) return;
    renewSubscriptionRef.current.open({ id: row.ownerUserId });
  };

  const openGrant = (row: AdminSubscriptionRow) => {
    if (!canGrantSubscription(row)) return;
    grantSubscriptionRef.current.open({
      workspaceId: row.workspaceId,
      workspaceName: row.workspaceName,
      bucket: row.bucket,
    });
  };

  const rowActions = (row: AdminSubscriptionRow): ActionMenuItem[] => [
    {
      id: "view",
      label: "مشاهده جزئیات",
      isDisabled: !row.ownerUserId,
      onAction: () => openDetails(row),
    },
    {
      id: "renew",
      label: "تمدید اشتراک",
      isDisabled: !row.ownerUserId,
      onAction: () => openRenew(row),
    },
  ];

  const columns: Column<AdminSubscriptionRow>[] = [
    {
      field: "displayCode",
      title: "شناسه اشتراک",
      responsive: { hideBelow: "lg" },
    },
    {
      field: "workspaceName",
      title: "مرکز",
      render: ({ rowData }) => rowData.workspaceName || "—",
    },
    {
      field: "ownerFullName",
      title: "مالک",
      render: ({ rowData }) => rowData.ownerFullName || "—",
    },
    {
      field: "planTitle",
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
      field: "bucket",
      title: "وضعیت",
      render: ({ rowData }) => {
        const meta = bucketMeta(rowData.bucket);
        return <Badge color={meta.color}>{meta.label}</Badge>;
      },
    },
    {
      field: "grant",
      title: "اعطای اشتراک",
      render: ({ rowData }) =>
        canGrantSubscription(rowData) ? (
          <Button
            variant="outlined"
            size="sm"
            onPress={() => openGrant(rowData)}
          >
            اعطای اشتراک
          </Button>
        ) : (
          "—"
        ),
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
      const meta = bucketMeta(row.bucket);
      return (
        <Badge color={meta.color} className="w-full justify-center">
          {meta.label}
        </Badge>
      );
    },
    title: {
      field: "ownerFullName",
      render: ({ rowData }) => rowData.ownerFullName || "—",
    },
    subtitle: {
      field: "ownerPhone",
      render: ({ rowData }) =>
        rowData.ownerPhone?.trim() || rowData.workspaceName || "—",
    },
    summary: [
      {
        field: "planTitle",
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
            {canGrantSubscription(rowData) && (
              <Button
                variant="outlined"
                className="w-full"
                onPress={() => openGrant(rowData)}
              >
                اعطای اشتراک
              </Button>
            )}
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
      <TableResponsive
        columns={columns}
        mobile={mobileCard}
        emptyState={{
          title: "اشتراکی ثبت نشده است",
          subtitle: "هنوز اشتراکی برای نمایش وجود ندارد.",
        }}
      />
      <SubscriptionRenew ref={renewSubscriptionRef} />
      <GrantSubscriptionModal ref={grantSubscriptionRef} />
    </>
  );
};

export default AdminSubscriptionTable;
