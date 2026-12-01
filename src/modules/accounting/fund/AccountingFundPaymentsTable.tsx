"use client";

import PhoneLink from "@/components/PhoneLink";
import TableMenuAction from "@/components/TableMenuAction";
import type { ActionMenuItem } from "st/components/ActionMenu";
import Button from "st/components/Button";
import {
  TableResponsive,
  type Column,
  type MobileCardConfig,
} from "st/components/Table";
import { formatNumber } from "st/utils/parser";
import { toJalali } from "st/utils/utils";
import {
  paymentTypeLabel,
  type AccountingPayment,
} from "./payments.types";

const formatDate = (value?: string | null) => (value ? toJalali(value) : "—");

const formatDateTime = (value?: string | null) => {
  if (!value) return "—";
  const parts = toJalali(value, true, true);
  return typeof parts === "string" ? parts : `${parts.date}، ${parts.time}`;
};

const formatAmount = (value?: number | null) =>
  value == null ? "—" : `${formatNumber(value, "en")} ریال`;

type Props = {
  onViewDocuments: (payment: AccountingPayment) => void;
};

export default function AccountingFundPaymentsTable({
  onViewDocuments,
}: Props) {
  const rowActions = (row: AccountingPayment): ActionMenuItem[] => [
    {
      id: "documents",
      label: "اسناد حسابداری",
      onAction: () => onViewDocuments(row),
    },
  ];

  const columns: Column<AccountingPayment>[] = [
    {
      field: "operationDate",
      title: "تاریخ عملیات",
      maxWidth: 120,
      hasDateFormatter: true,
    },
    {
      field: "type",
      title: "نوع",
      render: ({ rowData }) => paymentTypeLabel(rowData.type),
    },
    {
      field: "partyName",
      title: "شخص",
      render: ({ rowData }) => (
        <span className="text-font-brand truncate" title={rowData.partyName ?? ""}>
          {rowData.partyName?.trim() || "—"}
        </span>
      ),
    },
    {
      field: "accountName",
      title: "حساب",
      render: ({ rowData }) => rowData.accountName?.trim() || "—",
    },
    {
      field: "amount",
      title: "مبلغ",
      render: ({ rowData }) => formatAmount(rowData.amount),
    },
    {
      field: "description",
      title: "توضیحات",
      responsive: { hideBelow: "lg" },
      render: ({ rowData }) => rowData.description?.trim() || "—",
    },
    {
      field: "createdAt",
      title: "تاریخ ثبت سند",
      maxWidth: 140,
      render: ({ rowData }) => formatDateTime(rowData.createdAt),
    },
    {
      field: "createdByPhone",
      title: "مسئول ثبت سند",
      responsive: { hideBelow: "lg" },
      render: ({ rowData }) =>
        rowData.createdByPhone ? (
          <PhoneLink phone={rowData.createdByPhone} />
        ) : (
          "—"
        ),
    },
    {
      field: "ac",
      title: "عملیات",
      width: 120,
      hasFullSize: true,
      render: ({ rowData }) => (
        <TableMenuAction
          items={rowActions(rowData)}
          ariaLabel="عملیات دریافت و پرداخت"
        />
      ),
    },
  ];

  const mobile: MobileCardConfig<AccountingPayment> = {
    title: {
      field: "type",
      render: ({ rowData }) => (
        <span className="text-font-brand">
          {paymentTypeLabel(rowData.type)}
        </span>
      ),
    },
    subtitle: {
      field: "operationDate",
      render: ({ rowData }) =>
        `تاریخ عملیات: ${formatDate(rowData.operationDate)}`,
    },
    summary: [
      {
        label: "شخص",
        field: "partyName",
        render: ({ rowData }) => (
          <span className="text-font-brand">
            {rowData.partyName?.trim() || "—"}
          </span>
        ),
      },
      {
        label: "مبلغ",
        field: "amount",
        render: ({ rowData }) => (
          <span className="text-font-brand">{formatAmount(rowData.amount)}</span>
        ),
      },
      {
        label: "حساب",
        field: "accountName",
        render: ({ rowData }) => (
          <span className="text-font-brand">
            {rowData.accountName?.trim() || "—"}
          </span>
        ),
      },
      {
        label: "تاریخ ثبت سند",
        field: "createdAt",
        render: ({ rowData }) => (
          <span className="text-font-brand">
            {formatDateTime(rowData.createdAt)}
          </span>
        ),
      },
    ],
    footer: ({ rowData }) => (
      <div className="gap-4x flex flex-col">
        {rowActions(rowData).map((action) => (
          <Button
            key={action.id}
            variant="outlined"
            color="ghost"
            className="w-full"
            onPress={action.onAction}
          >
            {action.label}
          </Button>
        ))}
      </div>
    ),
  };

  return (
    <TableResponsive
      columns={columns}
      mobile={mobile}
      className="min-h-0 min-w-0 flex-1"
      emptyState={{
        title: "هنوز سند دریافت یا پرداختی ثبت نشده است",
        subtitle: "دریافت‌ها و پرداخت‌ها اینجا نمایش داده می‌شوند.",
        description:
          "با ثبت سند جدید می‌توانید گردش حساب‌های بانکی و صندوق را مدیریت کنید.",
      }}
    />
  );
}
