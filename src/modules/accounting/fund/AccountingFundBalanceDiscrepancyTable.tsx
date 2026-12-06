"use client";

import {
  TableResponsiveOffline,
  type Column,
  type MobileCardConfig,
} from "st/components/Table";
import { formatNumber } from "st/utils/parser";
import { FUND_ACCOUNT_TYPE_META } from "./fund.types";
import {
  BALANCE_DISCREPANCY_RESULT_META,
  type AccountingBalanceDiscrepancy,
} from "./balanceDiscrepancy.types";

const formatRial = (value?: number | null) =>
  value == null ? "—" : `${formatNumber(value, "en")} ریال`;

const formatDifference = (value: number) =>
  value === 0 ? "0" : formatRial(value);

const ResultLabel = ({
  result,
}: {
  result: AccountingBalanceDiscrepancy["result"];
}) => {
  const matched = result === "matched";
  return (
    <span className={matched ? "text-font-neutral" : "text-font-brand"}>
      {BALANCE_DISCREPANCY_RESULT_META[result].label}
    </span>
  );
};

type Props = {
  rows: AccountingBalanceDiscrepancy[];
  hasFilter: boolean;
};

export default function AccountingFundBalanceDiscrepancyTable({
  rows,
  hasFilter,
}: Props) {
  const columns: Column<AccountingBalanceDiscrepancy>[] = [
    {
      field: "name",
      title: "نام حساب",
      hasFullSize: true,
      render: ({ rowData }) => (
        <span className="text-font-brand truncate" title={rowData.name}>
          {rowData.name || "—"}
        </span>
      ),
    },
    {
      field: "type",
      title: "نوع حساب",
      render: ({ rowData }) => FUND_ACCOUNT_TYPE_META[rowData.type].label,
    },
    {
      field: "openingBalance",
      title: "موجودی اولیه",
      render: ({ rowData }) => formatRial(rowData.openingBalance),
    },
    {
      field: "calculatedBalance",
      title: "مانده محاسبه‌شده",
      render: ({ rowData }) => formatRial(rowData.calculatedBalance),
    },
    {
      field: "turnoverBalance",
      title: "مانده گردش",
      render: ({ rowData }) => formatRial(rowData.turnoverBalance),
    },
    {
      field: "difference",
      title: "اختلاف",
      render: ({ rowData }) => formatDifference(rowData.difference),
    },
    {
      field: "result",
      title: "نتیجه",
      render: ({ rowData }) => <ResultLabel result={rowData.result} />,
    },
  ];

  const mobile: MobileCardConfig<AccountingBalanceDiscrepancy> = {
    title: {
      field: "name",
      render: ({ rowData }) => (
        <span className="text-font-brand">{rowData.name || "—"}</span>
      ),
    },
    subtitle: {
      field: "type",
      render: ({ rowData }) =>
        `نوع حساب: ${FUND_ACCOUNT_TYPE_META[rowData.type].label}`,
    },
    summary: [
      {
        label: "موجودی اولیه",
        field: "openingBalance",
        render: ({ rowData }) => formatRial(rowData.openingBalance),
      },
      {
        label: "مانده محاسبه‌شده",
        field: "calculatedBalance",
        render: ({ rowData }) => formatRial(rowData.calculatedBalance),
      },
      {
        label: "مانده گردش",
        field: "turnoverBalance",
        render: ({ rowData }) => formatRial(rowData.turnoverBalance),
      },
      {
        label: "اختلاف",
        field: "difference",
        render: ({ rowData }) => formatDifference(rowData.difference),
      },
      { type: "divider" },
      {
        label: "نتیجه",
        field: "result",
        cols: 2,
        render: ({ rowData }) => <ResultLabel result={rowData.result} />,
      },
    ],
  };

  return (
    <TableResponsiveOffline
      columns={columns}
      data={rows}
      mobile={mobile}
      className="min-h-0 min-w-0 flex-1"
      hasFilter={hasFilter}
      filteredEmptyTitle="نتیجه‌ای یافت نشد"
      filteredEmptyDescription="حسابی با این نام در مغایرت مانده‌ها پیدا نشد."
      emptyState={{
        title: "مغایرت مانده‌ای ثبت نشده است",
        subtitle: "نتیجهٔ مقایسهٔ ماندهٔ صندوق و بانک اینجا نمایش داده می‌شود.",
        description:
          "پس از آماده‌شدن سرویس، با بررسی مجدد می‌توانید مغایرت‌ها را به‌روز کنید.",
      }}
    />
  );
}
