"use client";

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
  DOCUMENT_SOURCE_TYPE_META,
  documentAmount,
  documentSourceTypeLabel,
  type AccountingDocument,
  type DocumentSourceType,
} from "./documents.types";

const formatDate = (value?: string | null) => (value ? toJalali(value) : "—");

const formatAmount = (value?: string | number | null) => {
  if (value == null || value === "") return "—";
  const n = Number(value);
  return Number.isNaN(n) ? "—" : formatNumber(n, "en");
};

const TypeBadge = ({
  sourceType,
  fullWidth,
}: {
  sourceType?: string | null;
  fullWidth?: boolean;
}) => {
  const meta = sourceType
    ? DOCUMENT_SOURCE_TYPE_META[sourceType as DocumentSourceType]
    : undefined;
  const label = documentSourceTypeLabel(sourceType);

  return (
    <Badge
      variant="outlined"
      size="sm"
      color={meta?.color ?? "primary"}
      className={fullWidth ? "w-full justify-center" : undefined}
    >
      {`نوع عملیات: ${label}`}
    </Badge>
  );
};

type Props = {
  onView: (document: AccountingDocument) => void;
};

export default function AccountingDocumentsTable({ onView }: Props) {
  const columns: Column<AccountingDocument>[] = [
    {
      field: "sourceNumber",
      title: "شماره سند",
      render: ({ rowData }) => (
        <span className="text-font-brand" title={rowData.sourceNumber}>
          {rowData.sourceNumber || "—"}
        </span>
      ),
    },
    {
      field: "date",
      title: "تاریخ سند",
      maxWidth: 120,
      hasDateFormatter: true,
    },
    {
      field: "sourceType",
      title: "نوع عملیات",
      render: ({ rowData }) => documentSourceTypeLabel(rowData.sourceType),
    },
    {
      field: "debitTotal",
      title: "مبلغ سند (ریال)",
      render: ({ rowData }) => formatAmount(documentAmount(rowData)),
    },
    {
      field: "ac",
      title: "عملیات",
      width: 140,
      hasFullSize: true,
      render: ({ rowData }) => (
        <Button
          variant="outlined"
          color="ghost"
          onPress={() => onView(rowData)}
        >
          مشاهده سند
        </Button>
      ),
    },
  ];

  const mobile: MobileCardConfig<AccountingDocument> = {
    badge: (row) => <TypeBadge sourceType={row.sourceType} fullWidth />,
    title: {
      field: "sourceNumber",
      render: ({ rowData }) =>
        `شماره سند: ${rowData.sourceNumber?.trim() || "—"}`,
    },
    subtitle: {
      field: "date",
      render: ({ rowData }) => `تاریخ سند: ${formatDate(rowData.date)}`,
    },
    summary: [
      {
        label: "شرح سند",
        field: "description",
        cols: 2,
        render: ({ rowData }) => rowData.description?.trim() || "—",
      },
      {
        type: "divider",
      },
      {
        label: "مبلغ سند (ریال)",
        field: "debitTotal",
        cols: 2,
        render: ({ rowData }) => (
          <span className="text-font-brand heading-6">
            {formatAmount(documentAmount(rowData))}
          </span>
        ),
      },
    ],
    footer: ({ rowData }) => (
      <Button
        variant="outlined"
        color="ghost"
        className="w-full"
        onPress={() => onView(rowData)}
      >
        مشاهده سند
      </Button>
    ),
  };

  return (
    <TableResponsive
      columns={columns}
      mobile={mobile}
      onRowClick={onView}
      title="اسناد حسابداری"
      className="min-h-0 min-w-0 flex-1"
      emptyState={{
        title: "هنوز سندی ثبت نشده است",
        subtitle: "اسناد مالی اینجا نمایش داده می‌شوند.",
        description:
          "ثبت‌های حاصل از خرید، فروش، دریافت، پرداخت و گردش انبار اینجا دیده می‌شوند.",
      }}
    />
  );
}
