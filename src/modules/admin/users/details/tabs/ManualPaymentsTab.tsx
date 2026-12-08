"use client";

import { PLAN_CODES } from "@/constants/constants";
import type { AdminUserManualPayment } from "@/modules/admin/users/details/userDetails.types";
import { IconEye } from "icons";
import Badge from "st/components/Badge";
import type { IBadgeColor } from "st/components/Badge";
import Button from "st/components/Button";
import { Column, MobileCardConfig, TableResponsive } from "st/components/Table";
import { formatNumber } from "st/utils/parser";

const PAYMENT_STATUS_META: Record<
  AdminUserManualPayment["status"],
  { label: string; color: IBadgeColor }
> = {
  paid: { label: "موفق", color: "success" },
  pending: { label: "در انتظار", color: "warning" },
  failed: { label: "ناموفق", color: "error" },
};

const planLabel = (row: AdminUserManualPayment) =>
  row.planTitle?.trim() ||
  PLAN_CODES.find((plan) => plan.id === row.planCode)?.label ||
  row.planCode ||
  "—";

const statusMeta = (status?: AdminUserManualPayment["status"]) =>
  status
    ? PAYMENT_STATUS_META[status]
    : { label: "—", color: "neutral" as const };

const monthsLabel = (months?: number | null) =>
  months == null ? "—" : `${months} ماه`;

const openReceipt = (receiptUrl?: string | null) => {
  if (!receiptUrl) return;
  window.open(receiptUrl, "_blank", "noopener,noreferrer");
};

const ManualPaymentsTab = () => {
  const columns: Column<AdminUserManualPayment>[] = [
    {
      field: "id",
      title: "شناسه تراکنش",
      hasFullSize: true,
    },
    {
      field: "planCode",
      title: "نوع اشتراک",
      render: ({ rowData }) => planLabel(rowData),
    },
    {
      field: "months",
      title: "مدت اشتراک",
      render: ({ rowData }) => monthsLabel(rowData.months),
    },
    {
      field: "startsAt",
      title: "شروع اشتراک",
      hasDateFormatter: true,
    },
    {
      field: "endsAt",
      title: "پایان اشتراک",
      hasDateFormatter: true,
    },
    {
      field: "amountToman",
      title: "مبلغ",
      hasSeparator: true,
      render: ({ rowData }) => (
        <span className="body-base text-font-brand">
          {formatNumber(rowData.amountToman ?? 0)} تومان
        </span>
      ),
    },
    {
      field: "status",
      title: "وضعیت پرداخت",
      render: ({ rowData }) => {
        const meta = statusMeta(rowData.status);
        return <Badge color={meta.color}>{meta.label}</Badge>;
      },
    },
    {
      field: "receiptUrl",
      title: "تصویر رسید",
      width: 100,
      render: ({ rowData }) => (
        <Button
          icon={<IconEye />}
          iconOnly
          color="ghost"
          aria-label="تصویر رسید"
          isDisabled={!rowData.receiptUrl}
          onPress={() => openReceipt(rowData.receiptUrl)}
        />
      ),
    },
  ];

  const mobileCard: MobileCardConfig<AdminUserManualPayment> = {
    badge: (row) => {
      const meta = statusMeta(row.status);
      return (
        <Badge
          color={meta.color}
          variant="outlined"
          className="w-full justify-center"
        >
          {`وضعیت پرداخت: ${meta.label}`}
        </Badge>
      );
    },
    title: {
      field: "id",
      render: ({ rowData }) => (
        <span className="body-base text-font-brand">
          {`شناسه تراکنش: ${rowData.id}`}
        </span>
      ),
    },
    subtitle: {
      field: "planCode",
      render: ({ rowData }) => `نوع اشتراک: ${planLabel(rowData)}`,
    },
    summary: [
      {
        field: "startsAt",
        label: "تاریخ شروع اشتراک",
        hasDateFormatter: true,
      },
      {
        field: "months",
        label: "مدت اشتراک",
        render: ({ rowData }) => monthsLabel(rowData.months),
      },
      {
        field: "amountToman",
        label: "مبلغ",
        render: ({ rowData }) => (
          <span className="body-base text-font-brand">
            {formatNumber(rowData.amountToman ?? 0)} تومان
          </span>
        ),
      },
      {
        field: "endsAt",
        label: "تاریخ پایان اشتراک",
        hasDateFormatter: true,
      },
    ],
    expanded: [
      {
        type: "custom",
        render: ({ rowData }) =>
          rowData.receiptUrl ? (
            <Button
              variant="outlined"
              className="w-full"
              iconLeft={<IconEye />}
              onPress={() => openReceipt(rowData.receiptUrl)}
            >
              مشاهده تصویر رسید
            </Button>
          ) : (
            <p className="body-base text-font-neutral">رسیدی ثبت نشده است.</p>
          ),
      },
    ],
  };

  return (
    <TableResponsive
      columns={columns}
      mobile={mobileCard}
      title="پرداخت‌های دستی"
      emptyState={{
        title: "پرداخت دستی ثبت نشده است",
        subtitle: "پرداخت‌های دستی این میزکار اینجا نمایش داده می‌شوند.",
      }}
    />
  );
};

export default ManualPaymentsTab;
