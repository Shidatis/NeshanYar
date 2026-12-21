"use client";

import {
  TableResponsive,
  type Column,
  type MobileCardConfig,
} from "st/components/Table";
import { formatNumber } from "st/utils/parser";
import {
  FUND_ACCOUNT_TYPE_META,
  getFundAccountType,
} from "./fund.types";
import {
  BALANCE_DISCREPANCY_RESULT_META,
  getBalanceDiscrepancyResult,
  type AccountingBalanceDiscrepancy,
} from "./balanceDiscrepancy.types";

const toAmount = (value?: string | number | null) => {
  if (value == null || value === "") return null;
  const numeric = typeof value === "number" ? value : Number(value);
  return Number.isFinite(numeric) ? numeric : null;
};

const formatRial = (value?: string | number | null) => {
  const amount = toAmount(value);
  return amount == null ? "—" : `${formatNumber(amount, "en")} ریال`;
};

const formatDifference = (value?: string | number | null) => {
  const amount = toAmount(value);
  if (amount == null) return "—";
  return amount === 0 ? "0" : formatRial(amount);
};

const ResultLabel = ({
  result,
}: {
  result?: string | null;
}) => {
  const parsed = getBalanceDiscrepancyResult(result);
  if (!parsed) return <span>—</span>;
  const matched = parsed === "matched";
  return (
    <span className={matched ? "text-font-neutral" : "text-font-brand"}>
      {BALANCE_DISCREPANCY_RESULT_META[parsed].label}
    </span>
  );
};

export default function AccountingFundBalanceDiscrepancyTable() {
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
      render: ({ rowData }) => {
        const type = getFundAccountType(rowData.type);
        return type ? FUND_ACCOUNT_TYPE_META[type].label : "—";
      },
    },
    {
      field: "openingBalance",
      title: "موجودی اولیه",
      render: ({ rowData }) => formatRial(rowData.openingBalance),
    },
    {
      field: "bookBalance",
      title: "مانده محاسبه‌شده",
      render: ({ rowData }) => formatRial(rowData.bookBalance),
    },
    {
      field: "ledgerBalance",
      title: "مانده گردش",
      render: ({ rowData }) => formatRial(rowData.ledgerBalance),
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
      render: ({ rowData }) => {
        const type = getFundAccountType(rowData.type);
        return type
          ? `نوع حساب: ${FUND_ACCOUNT_TYPE_META[type].label}`
          : "نوع حساب: —";
      },
    },
    summary: [
      {
        label: "موجودی اولیه",
        field: "openingBalance",
        render: ({ rowData }) => formatRial(rowData.openingBalance),
      },
      {
        label: "مانده محاسبه‌شده",
        field: "bookBalance",
        render: ({ rowData }) => formatRial(rowData.bookBalance),
      },
      {
        label: "مانده گردش",
        field: "ledgerBalance",
        render: ({ rowData }) => formatRial(rowData.ledgerBalance),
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
    <TableResponsive
      columns={columns}
      mobile={mobile}
      datakey="data.items"
      totalItemsKey="data.total"
      className="min-h-0 min-w-0 flex-1"
      emptyState={{
        title: "مغایرت مانده‌ای ثبت نشده است",
        subtitle: "نتیجهٔ مقایسهٔ ماندهٔ حساب‌ها اینجا نمایش داده می‌شود.",
        description:
          "با بررسی مجدد می‌توانید آخرین وضعیت مطابقت مانده‌ها را ببینید.",
      }}
    />
  );
}
