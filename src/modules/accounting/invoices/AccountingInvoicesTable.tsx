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
  type InvoiceType,
} from "./invoices.types";
import { useAccountingWrite } from "@/modules/dashboard/subscription/useAccountingWrite";
import { lockWriteActions } from "@/modules/dashboard/subscription/lockWriteActions";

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

const StatusBadge = ({ isCancelled }: { isCancelled?: boolean }) => {
  const meta = isCancelled
    ? INVOICE_STATUS_META["cancelled"]
    : INVOICE_STATUS_META["active"];
  return (
    <Badge variant="filled" size="sm" color={meta.color}>
      {meta.label}
    </Badge>
  );
};

type Props = {
  onDetails: (invoice: AccountingInvoice) => void;
  onEdit: (invoice: AccountingInvoice) => void;
  onReturn: (invoice: AccountingInvoice) => void;
  onCancel: (invoice: AccountingInvoice) => void;
};

export default function AccountingInvoicesTable({
  onDetails,
  onEdit,
  onReturn,
  onCancel,
}: Props) {
  const canWrite = useAccountingWrite();
  const rowActions = (row: AccountingInvoice): ActionMenuItem[] => {
    const canEdit =
      row.type === "sale" || row.type === "purchase" || row.type === "waste";
    const canReturn = row.type === "sale" || row.type === "purchase";
    const isCancelled =
      row.isCancelled === true || row.status === "cancelled";
    const hasReturns = row.hasReturns === true;
    return lockWriteActions([
      {
        id: "details",
        label: "جزئیات",
        onAction: () => onDetails(row),
      },
      ...(canEdit && !isCancelled && !hasReturns
        ? [
            {
              id: "edit",
              label: "ویرایش فاکتور",
              onAction: () => onEdit(row),
            },
          ]
        : []),
      ...(canReturn && !isCancelled
        ? [
            {
              id: "return",
              label:
                row.type === "purchase" ? "برگشت از خرید" : "برگشت از فروش",
              onAction: () => onReturn(row),
            },
          ]
        : []),
      ...(!isCancelled
        ? [
            {
              id: "cancel",
              label: "ابطال فاکتور",
              tone: "danger" as const,
              onAction: () => onCancel(row),
            },
          ]
        : []),
    ], !canWrite, ["details"], "accounting");
  };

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
      field: "date",
      title: "تاریخ فاکتور",
      maxWidth: 120,
      hasDateFormatter: true,
    },
    {
      field: "type",
      title: "نوع",
      render: ({ rowData }) => <TypeBadge type={rowData.type} />,
    },
    {
      field: "partyName",
      title: "شخص",
    },
    {
      field: "totalAmount",
      title: "مبلغ نهایی",
      render: ({ value }) => formatAmount(value),
    },
    {
      field: "createdAt",
      title: "تاریخ ثبت",
      maxWidth: 160,
      responsive: { hideBelow: "lg" },
      render: ({ rowData }) => formatDateTime(rowData.createdAt),
    },
    {
      field: "isCancelled",
      title: "وضعیت",
      render: ({ value }) => <StatusBadge isCancelled={value} />,
    },
    {
      field: "updatedByName",
      title: "آخرین تغییر توسط",
      responsive: { hideBelow: "xl" },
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
        render: ({ rowData }) => (
          <StatusBadge isCancelled={rowData.status === "cancelled"} />
        ),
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
        field: "updatedByName",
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
            isDisabled={action.isDisabled}
            planLocked={action.planLocked}
            planFeature={action.planFeature}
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
      onRowClick={onDetails}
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
