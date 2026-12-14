"use client";

import { Column, MobileCardConfig, TableResponsive } from "st/components/Table";
import { formatNumber } from "st/utils/parser";
import FinancialTransactionStatusBadge from "./FinancialTransactionStatusBadge";
import type { FinancialTransaction } from "./financialTransactions.types";

const BrandText = ({ children }: { children: string }) => (
  <span className="text-font-brand">{children}</span>
);

const toman = (value: number) => `${formatNumber(value)}`;

const FinancialTransactionsTable = () => {
  const columns: Column<FinancialTransaction>[] = [
    {
      field: "publicCode",
      title: "شماره پیگیری",
      hasFullSize: true,
      render: ({ rowData }) => <BrandText>{rowData.publicCode}</BrandText>,
    },
    {
      field: "typeLabel",
      title: "نوع تراکنش",
      hasFullSize: true,
    },
    {
      field: "createdAt",
      title: "تاریخ تراکنش",
      hasDateFormatter: true,
      hasTime: true,
    },
    {
      field: "amountToman",
      title: "مبلغ تومان",
      hasSeparator: true,
    },
    {
      field: "serviceLabel",
      title: "حساب",
      render: ({ rowData }) => (
        <BrandText>{rowData.serviceLabel?.trim() || "—"}</BrandText>
      ),
    },
    {
      field: "status",
      title: "وضعیت",
      render: ({ rowData }) => (
        <FinancialTransactionStatusBadge
          status={rowData.status}
          statusLabel={rowData.statusLabel}
        />
      ),
    },
  ];

  const mobile: MobileCardConfig<FinancialTransaction> = {
    badge: (row) => (
      <FinancialTransactionStatusBadge
        status={row.status}
        statusLabel={row.statusLabel}
        variant="outlined"
        size="md"
        className="w-full justify-center"
      />
    ),
    title: {
      field: "typeLabel",
      render: ({ rowData }) =>
        `نوع تراکنش: ${rowData.typeLabel?.trim() || "—"}`,
    },
    subtitle: {
      field: "publicCode",
      render: ({ rowData }) => (
        <span className="body-base text-font-brand">
          {`شماره پیگیری: ${rowData.publicCode}`}
        </span>
      ),
    },
    summary: [
      {
        field: "createdAt",
        label: "تاریخ تراکنش",
        hasDateFormatter: true,
        hasTime: true,
      },
      {
        field: "amountToman",
        label: "مبلغ (تومان)",
        hasSeparator: true,
        render: ({ rowData }) => (
          <BrandText>{toman(rowData.amountToman ?? 0)}</BrandText>
        ),
      },
      {
        field: "serviceLabel",
        label: "حساب",
        render: ({ rowData }) => (
          <BrandText>{rowData.serviceLabel?.trim() || "—"}</BrandText>
        ),
      },
    ],
  };

  return (
    <TableResponsive
      columns={columns}
      rowKey="id"
      mobile={mobile}
      title="تراکنش‌ها"
      filteredEmptyTitle="تراکنشی با این مشخصات پیدا نشد"
      filteredEmptyDescription="عبارت جستجو یا فیلترها را تغییر دهید."
      className="min-w-0"
    />
  );
};

export default FinancialTransactionsTable;
