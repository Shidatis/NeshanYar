"use client";

import { PLAN_CODES } from "@/constants/constants";
import type { AdminUserWorkspaceTransaction } from "@/modules/admin/users/details/userDetails.types";
import Badge from "st/components/Badge";
import type { IBadgeColor } from "st/components/Badge";
import { Column, MobileCardConfig, TableResponsive } from "st/components/Table";
import { formatNumber } from "st/utils/parser";
import { toJalali } from "st/utils/utils";

const TRANSACTION_STATUS_META: Record<
  AdminUserWorkspaceTransaction["status"],
  { label: string; color: IBadgeColor }
> = {
  pending: { label: "در انتظار", color: "warning" },
  succeeded: { label: "موفق", color: "success" },
  failed: { label: "ناموفق", color: "error" },
};

const planLabel = (
  planCode?: AdminUserWorkspaceTransaction["targetPlanCode"],
) => PLAN_CODES.find((plan) => plan.id === planCode)?.label ?? planCode ?? "—";

const statusMeta = (status?: AdminUserWorkspaceTransaction["status"]) =>
  status
    ? TRANSACTION_STATUS_META[status]
    : { label: "—", color: "neutral" as const };

const PaymentHistoryTab = () => {
  const columns: Column<AdminUserWorkspaceTransaction>[] = [
    {
      field: "id",
      title: "شناسه تراکنش",
      hasFullSize: true,
    },
    {
      field: "transactionType",
      title: "نوع تراکنش",
    },
    {
      field: "targetPlanCode",
      title: "نوع طرح",
      render: ({ rowData }) => planLabel(rowData.targetPlanCode),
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
        const meta = statusMeta(rowData.status);
        return <Badge color={meta.color}>{meta.label}</Badge>;
      },
    },
  ];

  const mobileCard: MobileCardConfig<AdminUserWorkspaceTransaction> = {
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
        <span className="body-base text-font-brand">{`شناسه تراکنش: ${rowData.id}`}</span>
      ),
    },
    subtitle: {
      field: "transactionType",
      render: ({ rowData }) =>
        `نوع تراکنش: ${rowData.transactionType?.trim() || "—"}`,
    },
    summary: [
      {
        field: "targetPlanCode",
        label: "نوع طرح",
        render: ({ rowData }) => (
          <span className="body-base text-font-brand">
            {planLabel(rowData.targetPlanCode)}
          </span>
        ),
      },
      {
        field: "createdAt",
        label: "تاریخ تراکنش",
        render: ({ rowData }) => (
          <span className="body-base text-font-brand">
            {toJalali(rowData.createdAt ?? "")}
          </span>
        ),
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
