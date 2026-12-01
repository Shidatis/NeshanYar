"use client";

import ModalHeader from "@/components/modals/ModalHeader";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import Button from "st/components/Button";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import { ResponsiveModal } from "st/components/Modal";
import Spinner from "st/components/Spinner";
import {
  TableResponsiveOffline,
  type Column,
  type MobileCardConfig,
} from "st/components/Table";
import { GetApi } from "st/constants/api";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useApiQuery } from "st/hooks/useApi";
import { formatNumber } from "st/utils/parser";
import { toJalali } from "st/utils/utils";
import {
  FUND_LEDGER_KIND_OPTIONS,
  fundLedgerKindLabel,
  type AccountingFundAccount,
  type AccountingFundLedgerEntry,
  type FundLedgerKind,
} from "./fund.types";

const CustomDatePicker = dynamic(
  () => import("st/components/Form/DatePicker/CustomDatePicker"),
  { ssr: false },
);

const PRINT_CSS = `@media print {
  @page {
    size: A4;
    margin: 12mm;
  }
  body:has([data-fund-ledger-print]) :not([data-fund-ledger-print], [data-fund-ledger-print] *, :has([data-fund-ledger-print])) {
    display: none !important;
  }
  [data-fund-ledger-print] {
    display: block !important;
    position: static !important;
    width: 100% !important;
    max-width: none !important;
    margin: 0 !important;
    padding: 0 !important;
    background: white !important;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
}`;

type LedgerResponse =
  | AccountingFundLedgerEntry[]
  | {
      items?: AccountingFundLedgerEntry[];
      data?:
        | AccountingFundLedgerEntry[]
        | { items?: AccountingFundLedgerEntry[] };
    };

type LedgerFilters = {
  from?: string;
  to?: string;
  kind?: FundLedgerKind | null;
};

const EMPTY_FILTERS: LedgerFilters = {
  from: undefined,
  to: undefined,
  kind: null,
};

const unwrapLedger = (response?: LedgerResponse | null) => {
  const items = (() => {
    if (!response) return [];
    if (Array.isArray(response)) return response;
    if (Array.isArray(response.items)) return response.items;
    if (Array.isArray(response.data)) return response.data;
    if (response.data && Array.isArray(response.data.items)) {
      return response.data.items;
    }
    return [];
  })();

  return items.map((item, index) => ({
    ...item,
    id: item.id || `${item.date}-${item.kind ?? "row"}-${index}`,
  }));
};

const formatDate = (value?: string | null) => (value ? toJalali(value) : "—");

const formatAmount = (value?: number | null) =>
  value == null ? "—" : formatNumber(value, "en");

const formatBalance = (value?: number | null) =>
  value == null ? "—" : `${formatNumber(value, "en")} ریال`;

const columns: Column<AccountingFundLedgerEntry>[] = [
  {
    field: "date",
    title: "تاریخ",
    maxWidth: 120,
    render: ({ rowData }) => formatDate(rowData.date),
  },
  {
    field: "kind",
    title: "نوع",
    render: ({ rowData }) => fundLedgerKindLabel(rowData.kind),
  },
  {
    field: "description",
    title: "شرح",
    hasFullSize: true,
    render: ({ rowData }) => rowData.description?.trim() || "—",
  },
  {
    field: "inflow",
    title: "ورودی - ریال",
    render: ({ rowData }) => formatAmount(rowData.inflow),
  },
  {
    field: "outflow",
    title: "خروجی - ریال",
    render: ({ rowData }) => formatAmount(rowData.outflow),
  },
  {
    field: "balance",
    title: "مانده - ریال",
    render: ({ rowData }) => formatBalance(rowData.balance),
  },
];

const mobile: MobileCardConfig<AccountingFundLedgerEntry> = {
  title: {
    field: "kind",
    render: ({ rowData }) => (
      <span className="text-font-brand">
        {fundLedgerKindLabel(rowData.kind)}
      </span>
    ),
  },
  subtitle: {
    field: "date",
    render: ({ rowData }) => `تاریخ: ${formatDate(rowData.date)}`,
  },
  summary: [
    {
      label: "شرح",
      field: "description",
      cols: 2,
      render: ({ rowData }) => rowData.description?.trim() || "—",
    },
    {
      label: "ورودی - ریال",
      field: "inflow",
      render: ({ rowData }) => formatAmount(rowData.inflow),
    },
    {
      label: "خروجی - ریال",
      field: "outflow",
      render: ({ rowData }) => formatAmount(rowData.outflow),
    },
    {
      label: "مانده - ریال",
      field: "balance",
      cols: 2,
      render: ({ rowData }) => (
        <span className="text-font-brand">{formatBalance(rowData.balance)}</span>
      ),
    },
  ],
};

const FundLedgerPrintFrame = ({
  accountName,
  entries,
}: {
  accountName: string;
  entries: AccountingFundLedgerEntry[];
}) => (
  <div
    data-fund-ledger-print
    className="pointer-events-none fixed inset-0 -z-10 hidden overflow-hidden opacity-0 print:pointer-events-auto print:static print:z-auto print:block print:overflow-visible print:opacity-100"
  >
    <style>{PRINT_CSS}</style>
    <div className="gap-16x flex flex-col p-16x text-black">
      <h1 className="heading-b5">گردش حساب</h1>
      <p className="body-base">{`نام حساب: ${accountName}`}</p>
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr>
            {["تاریخ", "نوع", "شرح", "ورودی", "خروجی", "مانده"].map((title) => (
              <th
                key={title}
                className="border-border-subtle border-b p-8x text-start font-medium"
              >
                {title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {entries.map((row) => (
            <tr key={row.id}>
              <td className="border-border-subtle border-b p-8x">
                {formatDate(row.date)}
              </td>
              <td className="border-border-subtle border-b p-8x">
                {fundLedgerKindLabel(row.kind)}
              </td>
              <td className="border-border-subtle border-b p-8x">
                {row.description?.trim() || "—"}
              </td>
              <td className="border-border-subtle border-b p-8x">
                {formatAmount(row.inflow)}
              </td>
              <td className="border-border-subtle border-b p-8x">
                {formatAmount(row.outflow)}
              </td>
              <td className="border-border-subtle border-b p-8x">
                {formatBalance(row.balance)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export default function AccountingFundAccountLedgerModal({
  ref,
}: {
  ref: ModalRefType;
}) {
  const [filters, setFilters] = useState<LedgerFilters>(EMPTY_FILTERS);
  const [mounted, setMounted] = useState(false);

  const {
    isOpen,
    close,
    payload: account,
  } = useModalController<AccountingFundAccount>({
    ref,
    onOpen: () => setFilters(EMPTY_FILTERS),
    onClose: () => setFilters(EMPTY_FILTERS),
  });

  const accountId = account?.id ?? "";
  const accountName = account?.name?.trim() || "—";

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const params = useMemo(() => {
    const next: Record<string, string> = {};
    if (filters.from) next.from = filters.from;
    if (filters.to) next.to = filters.to;
    if (filters.kind) next.kind = filters.kind;
    return next;
  }, [filters]);

  const { data, isLoading, isError, refetch } = useApiQuery<LedgerResponse>({
    url: GetApi.accountingFundAccountLedger.url(accountId),
    queryKey: GetApi.accountingFundAccountLedger.key(accountId),
    params,
    queryOptions: { enabled: isOpen && !!accountId },
  });

  const entries = useMemo(() => unwrapLedger(data), [data]);

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
  };

  const handleClearFilters = () => setFilters(EMPTY_FILTERS);

  const handlePrint = () => {
    window.print();
  };

  const hasFilters = !!(filters.from || filters.to || filters.kind);

  return (
    <>
      <ResponsiveModal
        isOpen={isOpen}
        onOpenChange={handleOpenChange}
        modalName="accounting-fund-account-ledger"
        desktopModalClassName="w-[960px] max-w-[96vw] print:hidden"
        sheetModalClassName="print:hidden"
        desktopOverlayClassName="print:hidden"
        sheetOverlayClassName="print:hidden"
      >
        <div className="gap-24x flex flex-col print:hidden">
          <ModalHeader
            title="گردش حساب"
            description={`نام حساب: ${accountName}`}
            onOpenChange={handleOpenChange}
          />

          <div className="gap-8x flex flex-col sm:flex-row sm:items-end">
            <div className="gap-8x grid min-w-0 flex-1 grid-cols-1 sm:grid-cols-3">
              <CustomDatePicker
                label="از تاریخ"
                value={filters.from}
                onChange={(value) =>
                  setFilters((prev) => ({
                    ...prev,
                    from: value || undefined,
                  }))
                }
                hasClear
                portal
              />
              <CustomDatePicker
                label="تا تاریخ"
                value={filters.to}
                onChange={(value) =>
                  setFilters((prev) => ({
                    ...prev,
                    to: value || undefined,
                  }))
                }
                hasClear
                portal
              />
              <ComboboxById
                label="نوع تراکنش"
                items={[...FUND_LEDGER_KIND_OPTIONS]}
                value={filters.kind}
                onChange={(value) =>
                  setFilters((prev) => ({
                    ...prev,
                    kind: (value as FundLedgerKind | null) ?? null,
                  }))
                }
                placeholder="همه انواع"
                hasClear
                portal
              />
            </div>
            <Button
              color="ghost"
              className="shrink-0 max-sm:w-full"
              onPress={handleClearFilters}
              isDisabled={!hasFilters}
            >
              پاک کردن فیلترها
            </Button>
          </div>

          {isLoading ? (
            <div className="py-48x flex items-center justify-center">
              <Spinner />
            </div>
          ) : isError ? (
            <div className="gap-8x flex flex-col">
              <p role="alert">خطا در دریافت گردش حساب.</p>
              <Button onPress={() => refetch()}>تلاش مجدد</Button>
            </div>
          ) : (
            <TableResponsiveOffline
              columns={columns}
              data={entries}
              mobile={mobile}
              rowKey="id"
              variant="primary"
              className="min-w-0"
              emptyState={{ title: "گردشی برای این حساب ثبت نشده است" }}
            />
          )}

          <div className="pt-12x gap-16x border-border-subtle flex flex-col-reverse border-t border-dashed sm:flex-row">
            <Button color="ghost" className="w-full" onPress={close}>
              بازگشت
            </Button>
            <Button
              className="w-full"
              onPress={handlePrint}
              isDisabled={isLoading || isError}
            >
              چاپ گردش حساب
            </Button>
          </div>
        </div>
      </ResponsiveModal>

      {mounted &&
        isOpen &&
        createPortal(
          <FundLedgerPrintFrame accountName={accountName} entries={entries} />,
          document.body,
        )}
    </>
  );
}
