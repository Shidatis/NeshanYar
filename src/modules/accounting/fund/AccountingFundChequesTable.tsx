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
  CHEQUE_STATUS_META,
  CHEQUE_TYPE_META,
  getChequeStatus,
  getChequeType,
  type AccountingCheque,
  type ChequeStatus,
  type ChequeType,
} from "./cheques.types";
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

const TypeLabel = ({ type }: { type: ChequeType }) => (
  <span>{CHEQUE_TYPE_META[type].label}</span>
);

const StatusBadge = ({
  status,
  fullWidth,
}: {
  status: ChequeStatus;
  fullWidth?: boolean;
}) => {
  const meta = CHEQUE_STATUS_META[status];
  return (
    <Badge
      variant="filled"
      size="sm"
      color={meta.color}
      className={fullWidth ? "w-full justify-center" : undefined}
    >
      {fullWidth ? `وضعیت: ${meta.label}` : meta.label}
    </Badge>
  );
};

type Props = {
  onSettle: (cheque: AccountingCheque) => void;
  onPass: (cheque: AccountingCheque) => void;
  onCorrectSettlement: (cheque: AccountingCheque) => void;
  onRepresent: (cheque: AccountingCheque) => void;
  onCorrectBounce: (cheque: AccountingCheque) => void;
  onTransfer: (cheque: AccountingCheque) => void;
  onCorrectTransfer: (cheque: AccountingCheque) => void;
  onTransferHistory: (cheque: AccountingCheque) => void;
  onEdit: (cheque: AccountingCheque) => void;
  onBounce: (cheque: AccountingCheque) => void;
  onRefund: (cheque: AccountingCheque) => void;
  onCorrectRefund: (cheque: AccountingCheque) => void;
  onCancel: (cheque: AccountingCheque) => void;
  onHistory: (cheque: AccountingCheque) => void;
};

export default function AccountingFundChequesTable({
  onSettle,
  onPass,
  onCorrectSettlement,
  onRepresent,
  onCorrectBounce,
  onTransfer,
  onCorrectTransfer,
  onTransferHistory,
  onEdit,
  onBounce,
  onRefund,
  onCorrectRefund,
  onCancel,
  onHistory,
}: Props) {
  const canWrite = useAccountingWrite();
  const rowActions = (row: AccountingCheque): ActionMenuItem[] =>
    lockWriteActions(buildRowActions(row), !canWrite, [
      "history",
      "transfer-history",
    ], "accounting");

  const buildRowActions = (row: AccountingCheque): ActionMenuItem[] => {
    const status = getChequeStatus(row.status);
    const type = getChequeType(row.type);
    const historyAction: ActionMenuItem = {
      id: "history",
      label: "تاریخچه",
      onAction: () => onHistory(row),
    };

    if (status === "endorsed") {
      return [
        {
          id: "transfer-history",
          label: "سوابق واگذاری",
          onAction: () => onTransferHistory(row),
        },
        {
          id: "correct-transfer",
          label: "اصلاح واگذاری",
          onAction: () => onCorrectTransfer(row),
        },
        historyAction,
      ];
    }

    if (status === "cancelled" && type === "received") {
      return [
        {
          id: "transfer-history",
          label: "سوابق واگذاری",
          onAction: () => onTransferHistory(row),
        },
        {
          id: "correct-refund",
          label: "اصلاح استرداد",
          onAction: () => onCorrectRefund(row),
        },
        historyAction,
      ];
    }

    if (status === "cancelled") {
      return [historyAction];
    }

    if (status === "bounced" && type === "issued") {
      return [
        {
          id: "represent",
          label: "ارائه مجدد",
          onAction: () => onRepresent(row),
        },
        {
          id: "correct-bounce",
          label: "اصلاح برگشت",
          onAction: () => onCorrectBounce(row),
        },
        {
          id: "cancel",
          label: "ابطال",
          onAction: () => onCancel(row),
        },
        historyAction,
      ];
    }

    if (status === "bounced" && type === "received") {
      return [
        {
          id: "transfer-history",
          label: "سوابق واگذاری",
          onAction: () => onTransferHistory(row),
        },
        {
          id: "represent",
          label: "ارائه مجدد",
          onAction: () => onRepresent(row),
        },
        {
          id: "correct-bounce",
          label: "اصلاح برگشت",
          onAction: () => onCorrectBounce(row),
        },
        {
          id: "refund",
          label: "استرداد",
          onAction: () => onRefund(row),
        },
        historyAction,
      ];
    }

    if (status === "pending" && type === "issued") {
      return [
        {
          id: "pass",
          label: "پاس‌شدن چک",
          onAction: () => onPass(row),
        },
        {
          id: "edit",
          label: "ویرایش",
          onAction: () => onEdit(row),
        },
        {
          id: "bounce",
          label: "برگشت",
          onAction: () => onBounce(row),
        },
        {
          id: "cancel",
          label: "ابطال",
          onAction: () => onCancel(row),
        },
        historyAction,
      ];
    }

    if (status === "pending" && type === "received") {
      return [
        {
          id: "settle",
          label: "وصول چک",
          onAction: () => onSettle(row),
        },
        {
          id: "edit",
          label: "ویرایش",
          onAction: () => onEdit(row),
        },
        {
          id: "transfer",
          label: "واگذاری چک",
          onAction: () => onTransfer(row),
        },
        {
          id: "transfer-history",
          label: "سوابق واگذاری",
          onAction: () => onTransferHistory(row),
        },
        {
          id: "bounce",
          label: "برگشت",
          onAction: () => onBounce(row),
        },
        {
          id: "refund",
          label: "استرداد",
          onAction: () => onRefund(row),
        },
        historyAction,
      ];
    }

    if (status === "settled" && type === "issued") {
      return [
        {
          id: "correct-settlement",
          label: "اصلاح وصول",
          onAction: () => onCorrectSettlement(row),
        },
        historyAction,
      ];
    }

    if (status === "settled" && type === "received") {
      return [
        {
          id: "transfer-history",
          label: "سوابق واگذاری",
          onAction: () => onTransferHistory(row),
        },
        {
          id: "correct-settlement",
          label: "اصلاح وصول",
          onAction: () => onCorrectSettlement(row),
        },
        historyAction,
      ];
    }

    return [historyAction];
  };

  const renderActions = (row: AccountingCheque) => (
    <TableMenuAction items={rowActions(row)} ariaLabel="عملیات چک" />
  );

  const columns: Column<AccountingCheque>[] = [
    {
      field: "row",
      title: "ردیف",
      width: 64,
      render: ({ rowIndex }) => rowIndex + 1,
    },
    {
      field: "type",
      title: "نوع",
      render: ({ rowData }) => {
        const type = getChequeType(rowData.type);
        return type ? <TypeLabel type={type} /> : "—";
      },
    },
    {
      field: "number",
      title: "شماره چک",
      render: ({ rowData }) => (
        <span className="text-font-brand" title={rowData.number ?? ""}>
          {rowData.number?.trim() || "—"}
        </span>
      ),
    },
    {
      field: "bankName",
      title: "بانک",
      render: ({ rowData }) => rowData.bankName?.trim() || "—",
    },
    {
      field: "partyName",
      title: "شخص",
      render: ({ rowData }) => (
        <span className="truncate" title={rowData.partyName ?? ""}>
          {rowData.partyName?.trim() || "—"}
        </span>
      ),
    },
    {
      field: "amount",
      title: "مبلغ",
      render: ({ rowData }) => formatAmount(rowData.amount),
    },
    {
      field: "dueDate",
      title: "سررسید",
      maxWidth: 120,
      hasDateFormatter: true,
    },
    {
      field: "status",
      title: "وضعیت",
      render: ({ rowData }) => {
        const status = getChequeStatus(rowData.status);
        return status ? <StatusBadge status={status} /> : "—";
      },
    },
    {
      field: "updatedAt",
      title: "آخرین ویرایش",
      maxWidth: 140,
      responsive: { hideBelow: "lg" },
      render: ({ rowData }) => formatDateTime(rowData.updatedAt),
    },
    {
      field: "ac",
      title: "عملیات",
      width: 120,
      hasFullSize: true,
      render: ({ rowData }) => renderActions(rowData),
    },
  ];

  const mobile: MobileCardConfig<AccountingCheque> = {
    badge: (row) => {
      const status = getChequeStatus(row.status);
      return status ? <StatusBadge status={status} fullWidth /> : null;
    },
    title: {
      field: "type",
      render: ({ rowData }) => {
        const type = getChequeType(rowData.type);
        return (
          <span className="text-font-brand">
            {type ? CHEQUE_TYPE_META[type].label : "—"}
          </span>
        );
      },
    },
    subtitle: {
      field: "bankName",
      render: ({ rowData }) => `بانک: ${rowData.bankName?.trim() || "—"}`,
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
        label: "سررسید",
        field: "dueDate",
        render: ({ rowData }) => (
          <span className="text-font-brand">{formatDate(rowData.dueDate)}</span>
        ),
      },
      {
        label: "آخرین ویرایش",
        field: "updatedAt",
        render: ({ rowData }) => (
          <span className="text-font-brand">
            {formatDateTime(rowData.updatedAt)}
          </span>
        ),
      },
    ],
    footer: ({ rowData }) => {
      const actions = rowActions(rowData);
      return (
        <div className="gap-4x grid grid-cols-2">
          {actions.map((action) => (
            <Button
              key={action.id}
              variant="outlined"
              color="ghost"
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
      );
    },
  };

  return (
    <TableResponsive
      columns={columns}
      mobile={mobile}
      onRowClick={onHistory}
      className="min-h-0 min-w-0 flex-1"
      emptyState={{
        title: "هنوز چکی ثبت نشده است",
        subtitle: "چک‌های دریافتی و پرداختی اینجا نمایش داده می‌شوند.",
        description:
          "با ثبت چک جدید می‌توانید وصول، واگذاری و وضعیت چک‌ها را مدیریت کنید.",
      }}
    />
  );
}
