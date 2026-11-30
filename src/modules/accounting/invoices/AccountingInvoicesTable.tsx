"use client";

import TableMenuAction from "@/components/TableMenuAction";
import type { ActionMenuItem } from "st/components/ActionMenu";
import Badge from "st/components/Badge";
import Button from "st/components/Button";
import {
  TableResponsive,
  type Column,
  type MobileCardConfig,
} from "st/components/Table";
import { formatNumber } from "st/utils/parser";
import { toJalali } from "st/utils/utils";
import {
  INVOICE_STATUS_META,
  INVOICE_TYPE_META,
  type AccountingInvoice,
  type InvoiceStatus,
  type InvoiceType,
} from "./invoices.types";

const formatDate = (value?: string | null) => (value ? toJalali(value) : "—");

const formatDateTime = (value?: string | null) => {
  if (!value) return "—";
  const parts = toJalali(value, true, true);
  return typeof parts === "string" ? parts : `${parts.date}، ${parts.time}`;
};

const formatAmount = (value?: number | null) =>
  value == null ? "—" : `${formatNumber(value, "en")} ریال`;

const TypeBadge = ({
  type,
  fullWidth,
}: {
  type: InvoiceType;
  fullWidth?: boolean;
}) => {
  const meta = INVOICE_TYPE_META[type];
  return (
    <Badge
      variant="outlined"
      size="sm"
      color={meta.color}
      className={fullWidth ? "w-full justify-center" : undefined}
    >
      {meta.label}
    </Badge>
  );
};

const StatusBadge = ({ status }: { status: InvoiceStatus }) => {
  const meta = INVOICE_STATUS_META[status];
  return (
    <Badge variant="filled" size="sm" color={meta.color}>
      {meta.label}
    </Badge>
  );
};

export default function AccountingInvoicesTable() {
  const rowActions = (_row: AccountingInvoice): ActionMenuItem[] => [
    {
      id: "details",
      label: "جزئیات",
      onAction: () => {},
    },
    {
      id: "edit",
      label: "ویرایش فاکتور",
      onAction: () => {},
    },
    {
      id: "return-sale",
      label: "برگشت از فروش",
      onAction: () => {},
    },
    {
      id: "cancel",
      label: "ابطال فاکتور",
      tone: "danger",
      onAction: () => {},
    },
  ];

  const columns: Column<AccountingInvoice>[] = [
    {
      field: "row",
      title: "ردیف",
      width: 64,
      render: ({ rowIndex }) => rowIndex + 1,
    },
    {
      field: "number",
      title: "شماره",
      render: ({ rowData }) => (
        <span className="text-font-brand" title={rowData.number}>
          {rowData.number || "—"}
        </span>
      ),
    },
    {
      field: "invoiceDate",
      title: "تاریخ فاکتور",
      maxWidth: 120,
      render: ({ rowData }) => formatDate(rowData.invoiceDate),
    },
    {
      field: "type",
      title: "نوع",
      render: ({ rowData }) => <TypeBadge type={rowData.type} />,
    },
    {
      field: "personName",
      title: "شخص",
      hasFullSize: true,
      render: ({ rowData }) => (
        <span className="truncate" title={rowData.personName ?? undefined}>
          {rowData.personName || "—"}
        </span>
      ),
    },
    {
      field: "finalAmount",
      title: "مبلغ نهایی",
      render: ({ rowData }) => formatAmount(rowData.finalAmount),
    },
    {
      field: "createdAt",
      title: "تاریخ ثبت",
      maxWidth: 160,
      responsive: { hideBelow: "lg" },
      render: ({ rowData }) => formatDateTime(rowData.createdAt),
    },
    {
      field: "status",
      title: "وضعیت",
      // render: ({ rowData }) => <StatusBadge status={rowData.status} />,
    },
    {
      field: "lastChangedBy",
      title: "آخرین تغییر توسط",
      responsive: { hideBelow: "xl" },
      render: ({ rowData }) => rowData.lastChangedBy || "—",
    },
    {
      field: "ac",
      title: "عملیات",
      width: 120,
      hasFullSize: true,
      render: ({ rowData }) => (
        <TableMenuAction
          items={rowActions(rowData)}
          ariaLabel="عملیات فاکتور"
        />
      ),
    },
  ];

  const mobile: MobileCardConfig<AccountingInvoice> = {
    badge: (row) => <TypeBadge type={row.type} fullWidth />,
    title: {
      field: "number",
      render: ({ rowData }) => (
        <span className="text-font-brand">{rowData.number || "—"}</span>
      ),
    },
    subtitle: {
      label: "شخص",
      field: "personName",
      render: ({ rowData }) => rowData.personName || "—",
    },
    summary: [
      {
        label: "مبلغ نهایی",
        field: "finalAmount",
        cols: 2,
        render: ({ rowData }) => formatAmount(rowData.finalAmount),
      },
      {
        label: "تاریخ فاکتور",
        field: "invoiceDate",
        render: ({ rowData }) => formatDate(rowData.invoiceDate),
      },
      {
        label: "وضعیت",
        field: "status",
        render: ({ rowData }) => <StatusBadge status={rowData.status} />,
      },
    ],
    expanded: [
      {
        label: "تاریخ ثبت",
        field: "createdAt",
        render: ({ rowData }) => formatDateTime(rowData.createdAt),
      },
      {
        label: "آخرین تغییر توسط",
        field: "lastChangedBy",
        render: ({ rowData }) => rowData.lastChangedBy || "—",
      },
    ],
    footer: ({ rowData }) => (
      <div className="gap-4x flex flex-col">
        {rowActions(rowData).map((action) => (
          <Button
            key={action.id}
            variant="outlined"
            color={action.tone === "danger" ? "error" : "ghost"}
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
      title="فاکتورهای خرید و فروش"
      className="min-h-0 min-w-0 flex-1"
      emptyState={{
        title: "هنوز فاکتوری ثبت نشده است",
        subtitle: "فاکتورهای خرید و فروش اینجا نمایش داده می‌شوند.",
        description:
          "با ایجاد اولین فاکتور می‌توانید خرید و فروش را یک‌جا مدیریت کنید.",
      }}
    />
  );
}
