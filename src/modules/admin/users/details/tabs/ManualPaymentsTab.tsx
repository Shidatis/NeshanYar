"use client";

import { PLAN_CODES } from "@/constants/constants";
import { IconEye } from "icons";
import Badge from "st/components/Badge";
import type { IBadgeColor } from "st/components/Badge";
import Button from "st/components/Button";
import { Column, MobileCardConfig, TableResponsive } from "st/components/Table";
import { formatNumber } from "st/utils/parser";

export interface AdminUserManualPaymentItem {
  id: string;
  publicCode: string;
  type: string;
  typeLabel: string;
  planCode: string;
  planTitle: string;
  amountToman: number;
  status: string;
  statusLabel: string;
  source: string;
  authority: string | null;
  refId: string;
  receiptUrl: string;
  createdAt: string;
}

const PAYMENT_STATUS_COLOR: Record<string, IBadgeColor> = {
  succeeded: "success",
  pending: "warning",
  failed: "error",
};

const planLabel = (row: AdminUserManualPaymentItem) =>
  row.planTitle?.trim() ||
  PLAN_CODES.find((plan) => plan.id === row.planCode)?.label ||
  row.planCode ||
  "—";

const transactionId = (row: AdminUserManualPaymentItem) =>
  row.publicCode?.trim() || row.id || "—";

const statusMeta = (row: AdminUserManualPaymentItem) => ({
  label: row.statusLabel?.trim() || "—",
  color: PAYMENT_STATUS_COLOR[row.status] ?? ("neutral" as const),
});

const openReceipt = (receiptUrl?: string | null) => {
  if (!receiptUrl) return;
  window.open(receiptUrl, "_blank", "noopener,noreferrer");
};

const ManualPaymentsTab = () => {
  const columns: Column<AdminUserManualPaymentItem>[] = [
    {
      field: "publicCode",
      title: "شناسه تراکنش",
      hasFullSize: true,
      render: ({ rowData }) => transactionId(rowData),
    },
    {
      field: "planCode",
      title: "نوع اشتراک",
      render: ({ rowData }) => planLabel(rowData),
    },
    {
      field: "createdAt",
      title: "تاریخ تراکنش",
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
        const meta = statusMeta(rowData);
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

  const mobileCard: MobileCardConfig<AdminUserManualPaymentItem> = {
    badge: (row) => {
      const meta = statusMeta(row);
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
      field: "publicCode",
      render: ({ rowData }) => (
        <span className="body-base text-font-brand">
          {`شناسه تراکنش: ${transactionId(rowData)}`}
        </span>
      ),
    },
    subtitle: {
      field: "planCode",
      render: ({ rowData }) => `نوع اشتراک: ${planLabel(rowData)}`,
    },
    summary: [
      {
        field: "createdAt",
        label: "تاریخ تراکنش",
        hasDateFormatter: true,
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
