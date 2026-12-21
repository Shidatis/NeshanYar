"use client";

import { PLAN_CODES } from "@/constants/constants";
import Badge from "st/components/Badge";
import type { IBadgeColor } from "st/components/Badge";
import { Column, MobileCardConfig, TableResponsive } from "st/components/Table";
import { formatNumber } from "st/utils/parser";

export interface AdminUserWorkspaceTransactionItem {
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
  refId: string | null;
  receiptUrl: string | null;
  createdAt: string;
}

const TRANSACTION_STATUS_COLOR: Record<string, IBadgeColor> = {
  pending: "warning",
  succeeded: "success",
  failed: "error",
};

const planLabel = (row: AdminUserWorkspaceTransactionItem) =>
  row.planTitle?.trim() ||
  PLAN_CODES.find((plan) => plan.id === row.planCode)?.label ||
  row.planCode ||
  "—";

const transactionId = (row: AdminUserWorkspaceTransactionItem) =>
  row.publicCode?.trim() || row.id || "—";

const statusMeta = (row: AdminUserWorkspaceTransactionItem) => ({
  label: row.statusLabel?.trim() || "—",
  color: TRANSACTION_STATUS_COLOR[row.status] ?? ("neutral" as const),
});

const PaymentHistoryTab = () => {
  const columns: Column<AdminUserWorkspaceTransactionItem>[] = [
    {
      field: "publicCode",
      title: "شناسه تراکنش",
      hasFullSize: true,
      render: ({ rowData }) => transactionId(rowData),
    },
    {
      field: "typeLabel",
      title: "نوع تراکنش",
      render: ({ rowData }) => rowData.typeLabel?.trim() || "—",
    },
    {
      field: "planCode",
      title: "نوع طرح",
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
  ];

  const mobileCard: MobileCardConfig<AdminUserWorkspaceTransactionItem> = {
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
      field: "typeLabel",
      render: ({ rowData }) =>
        `نوع تراکنش: ${rowData.typeLabel?.trim() || "—"}`,
    },
    summary: [
      {
        field: "planCode",
        label: "نوع طرح",
        render: ({ rowData }) => (
          <span className="body-base text-font-brand">
            {planLabel(rowData)}
          </span>
        ),
      },
      {
        field: "createdAt",
        label: "تاریخ تراکنش",
        hasDateFormatter: true,
      },
      { type: "divider" },
      {
        field: "amountToman",
        label: "مبلغ",
        cols: 2,
        render: ({ rowData }) => (
          <span className="body-base text-font-brand">
            {formatNumber(rowData.amountToman ?? 0)} تومان
          </span>
        ),
      },
    ],
  };

  return (
    <TableResponsive
      columns={columns}
      mobile={mobileCard}
      title="تاریخچه پرداخت‌های مشتری"
    />
  );
};

export default PaymentHistoryTab;
