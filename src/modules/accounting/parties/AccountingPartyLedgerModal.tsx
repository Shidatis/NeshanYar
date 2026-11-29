"use client";

import ModalHeader from "@/components/modals/ModalHeader";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import Button from "st/components/Button";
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
import type { AccountingParty } from "./parties.types";
import {
  PARTY_STATEMENT_DISCLAIMER,
  PARTY_STATEMENT_INTRO,
  type PartyStatement,
  type PartyStatementAmount,
  type PartyStatementEntry,
} from "./partyStatement.types";

const PRINT_CSS = `@media print {
  @page {
    size: A4;
    margin: 12mm;
  }
  body:has([data-party-ledger-print]) :not([data-party-ledger-print], [data-party-ledger-print] *, :has([data-party-ledger-print])) {
    display: none !important;
  }
  [data-party-ledger-print] {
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

type StatementResponse = PartyStatement | { data: PartyStatement };

const unwrapStatement = (response?: StatementResponse | null) => {
  if (!response) return null;
  if ("entries" in response && Array.isArray(response.entries)) {
    return response;
  }
  if ("data" in response) return response.data ?? null;
  return null;
};

const toNumber = (value: PartyStatementAmount) => {
  if (value == null || value === "") return null;
  const n = Number(String(value).replace(/,/g, "").trim());
  return Number.isFinite(n) ? n : null;
};

const rial = (amount: number) => `${formatNumber(amount, "en")} ریال`;

const formatAmount = (value: PartyStatementAmount) => {
  const n = toNumber(value);
  if (n == null) return "—";
  return rial(n);
};

const formatDate = (value?: string | null) => {
  if (!value) return "—";
  if (/^\d{4}\/\d{2}\/\d{2}$/.test(value)) return value;
  return toJalali(value);
};

const entryDescription = (row: PartyStatementEntry) => {
  const parts = [row.accountName, row.description, row.title].filter(
    (part) => typeof part === "string" && part.trim(),
  );
  return parts[0] || "—";
};

const netAmount = (
  amount: PartyStatementAmount,
  returnAmount: PartyStatementAmount,
) => {
  const base = toNumber(amount);
  const returned = toNumber(returnAmount) ?? 0;
  if (base == null) return null;
  return base - returned;
};

type SummaryItem = {
  id: string;
  label: string;
  getValue: (statement: PartyStatement | null) => PartyStatementAmount;
};

const SUMMARY_TOP_START: SummaryItem[] = [
  {
    id: "balance",
    label: "مانده خالص حساب",
    getValue: (s) => s?.balance,
  },
  {
    id: "openReceivables",
    label: "مطالبات باز فاکتورهای فروش",
    getValue: (s) => s?.openReceivables,
  },
  {
    id: "openPayables",
    label: "بدهی باز فاکتورهای خرید",
    getValue: (s) => s?.openPayables,
  },
];
const SUMMARY_TOP_END: SummaryItem[] = [
  {
    id: "unallocatedReceipts",
    label: "دریافت تخصیص‌نیافته",
    getValue: (s) => s?.unallocatedReceipts,
  },
  {
    id: "openPayablesSettled",
    label: "بدهی باز فاکتورهای خرید",
    getValue: (s) => s?.openPayables,
  },
];
const SUMMARY_BOTTOM_START: SummaryItem[] = [
  {
    id: "netSalesFromReturns",
    label: "فروش خالص از برگشت",
    getValue: (s) => netAmount(s?.salesAmount, s?.salesReturnAmount),
  },
  {
    id: "netPurchasesFromReturns",
    label: "خرید خالص از برگشت",
    getValue: (s) =>
      netAmount(s?.purchasesAmount, s?.purchaseReturnAmount),
  },
  {
    id: "openPayablesDetail",
    label: "بدهی باز فاکتورهای خرید",
    getValue: (s) => s?.openPayables,
  },
];
const SUMMARY_BOTTOM_END: SummaryItem[] = [
  {
    id: "receivedAmount",
    label: "جمع دریافت",
    getValue: (s) => s?.receivedAmount,
  },
  {
    id: "paidAmount",
    label: "جمع پرداخت",
    getValue: (s) => s?.paidAmount,
  },
];

const SummaryRow = ({
  label,
  value,
}: {
  label: string;
  value: PartyStatementAmount;
}) => (
  <div className="gap-16x flex items-baseline justify-between">
    <span className="body-base shrink-0">{label}</span>
    <span className="body-base text-end tabular-nums">
      {formatAmount(value)}
    </span>
  </div>
);

const SummaryColumn = ({
  items,
  statement,
}: {
  items: SummaryItem[];
  statement: PartyStatement | null;
}) => (
  <div className="gap-12x flex flex-col">
    {items.map(({ id, label, getValue }) => (
      <SummaryRow key={id} label={label} value={getValue(statement)} />
    ))}
  </div>
);

const columns: Column<PartyStatementEntry>[] = [
  {
    field: "date",
    title: "تاریخ",
    maxWidth: 110,
    render: ({ rowData }) => formatDate(rowData.date),
  },
  {
    field: "kind",
    title: "سند",
    maxWidth: 80,
    render: ({ rowData }) => rowData.kind || rowData.title || "—",
  },
  {
    field: "number",
    title: "شماره",
    maxWidth: 120,
    render: ({ rowData }) => rowData.number || "—",
  },
  {
    field: "description",
    title: "حساب / توضیحات",
    hasFullSize: true,
    render: ({ rowData }) => entryDescription(rowData),
  },
  {
    field: "debit",
    title: "بدهکار",
    render: ({ rowData }) => formatAmount(rowData.debit),
  },
  {
    field: "credit",
    title: "بستانکار",
    render: ({ rowData }) => formatAmount(rowData.credit),
  },
  {
    field: "balance",
    title: "مانده",
    render: ({ rowData }) => formatAmount(rowData.balance),
  },
];

const mobile: MobileCardConfig<PartyStatementEntry> = {
  title: {
    field: "number",
    render: ({ rowData }) => (
      <span className="text-font-brand">{rowData.number || "—"}</span>
    ),
  },
  subtitle: {
    label: "تاریخ",
    field: "date",
    render: ({ rowData }) => formatDate(rowData.date),
  },
  summary: [
    {
      label: "بدهکار",
      field: "debit",
      render: ({ rowData }) => formatAmount(rowData.debit),
    },
    {
      label: "بستانکار",
      field: "credit",
      render: ({ rowData }) => formatAmount(rowData.credit),
    },
    { type: "divider" },
    {
      label: "مانده",
      field: "balance",
      cols: 2,
      render: ({ rowData }) => formatAmount(rowData.balance),
    },
  ],
  expanded: [
    {
      label: "حساب / توضیحات",
      field: "description",
      cols: 2,
      render: ({ rowData }) => entryDescription(rowData),
    },
    {
      label: "سند",
      field: "kind",
      render: ({ rowData }) => rowData.kind || rowData.title || "—",
    },
  ],
};

const toFileName = (value: string) =>
  value.replace(/[#\\/:*?"<>|]/g, "").trim();

const PartyLedgerPrintFrame = ({
  partyName,
  statement,
}: {
  partyName: string;
  statement: PartyStatement | null;
}) => {
  const entries = statement?.entries ?? [];

  return (
    <div data-party-ledger-print className="hidden print:block" dir="rtl">
      <style>{PRINT_CSS}</style>
      <div className="gap-16x flex flex-col">
        <div className="gap-8x flex flex-col">
          <h6 className="heading-b6">{`گردش حساب ( ${partyName} )`}</h6>
          <p className="body-base">{PARTY_STATEMENT_INTRO}</p>
        </div>

        <div className="bg-surface-default grid grid-cols-2">
          <div className="p-16x">
            <SummaryColumn items={SUMMARY_TOP_START} statement={statement} />
          </div>
          <div className="bg-surface-subtle p-16x">
            <SummaryColumn items={SUMMARY_TOP_END} statement={statement} />
          </div>
        </div>

        <div className="gap-x-32x gap-y-12x p-16x grid grid-cols-2">
          <SummaryColumn items={SUMMARY_BOTTOM_START} statement={statement} />
          <SummaryColumn items={SUMMARY_BOTTOM_END} statement={statement} />
        </div>

        <p className="body-base text-font-error">{PARTY_STATEMENT_DISCLAIMER}</p>

        <table className="border-border-subtle w-full border-collapse text-start">
          <thead>
            <tr className="bg-surface-brandSubtle">
              <th className="body-base p-8x font-medium">تاریخ</th>
              <th className="body-base p-8x font-medium">سند</th>
              <th className="body-base p-8x font-medium">شماره</th>
              <th className="body-base p-8x font-medium">حساب / توضیحات</th>
              <th className="body-base p-8x font-medium">بدهکار</th>
              <th className="body-base p-8x font-medium">بستانکار</th>
              <th className="body-base p-8x font-medium">مانده</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((row) => (
              <tr
                key={row.documentId || `${row.date}-${row.number}`}
                className="border-border-subtle border-t"
              >
                <td className="body-base p-8x">{formatDate(row.date)}</td>
                <td className="body-base p-8x">
                  {row.kind || row.title || "—"}
                </td>
                <td className="body-base p-8x">{row.number || "—"}</td>
                <td className="body-base p-8x">{entryDescription(row)}</td>
                <td className="body-base p-8x tabular-nums">
                  {formatAmount(row.debit)}
                </td>
                <td className="body-base p-8x tabular-nums">
                  {formatAmount(row.credit)}
                </td>
                <td className="body-base p-8x tabular-nums">
                  {formatAmount(row.balance)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default function AccountingPartyLedgerModal({
  ref,
}: {
  ref: ModalRefType;
}) {
  const [mounted, setMounted] = useState(false);
  const { isOpen, close, payload: party } =
    useModalController<AccountingParty>({ ref });
  const partyId = party?.id ?? "";

  const { data, isLoading, isError, refetch } = useApiQuery<StatementResponse>({
    url: GetApi.accountingPartyStatement.url(partyId),
    queryKey: GetApi.accountingPartyStatement.key(partyId),
    queryOptions: { enabled: isOpen && !!partyId },
  });

  const statement = useMemo(() => unwrapStatement(data), [data]);
  const partyName =
    statement?.partyName?.trim() || party?.name?.trim() || "—";
  const entries = statement?.entries ?? [];

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
  };

  const handlePrint = () => {
    const previousTitle = document.title;
    const fileName = toFileName(`گردش-حساب-${partyName}`);
    const restore = () => {
      document.title = previousTitle;
      window.removeEventListener("afterprint", restore);
    };
    if (fileName) document.title = fileName;
    window.addEventListener("afterprint", restore);
    window.print();
  };

  return (
    <>
      <ResponsiveModal
        isOpen={isOpen}
        onOpenChange={handleOpenChange}
        modalName="accounting-party-ledger"
        desktopModalClassName="w-[960px] max-w-[96vw] print:hidden"
        sheetModalClassName="print:hidden"
        desktopOverlayClassName="print:hidden"
        sheetOverlayClassName="print:hidden"
      >
        <div className="gap-24x flex flex-col print:hidden">
          <ModalHeader
            title={`گردش حساب ( ${partyName} )`}
            description={PARTY_STATEMENT_INTRO}
            onOpenChange={handleOpenChange}
          />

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
            <div className="gap-16x flex flex-col">
              <div className="bg-surface-default grid sm:grid-cols-2">
                <div className="p-16x">
                  <SummaryColumn
                    items={SUMMARY_TOP_START}
                    statement={statement}
                  />
                </div>
                <div className="bg-surface-subtle p-16x">
                  <SummaryColumn
                    items={SUMMARY_TOP_END}
                    statement={statement}
                  />
                </div>
              </div>

              <div className="gap-x-32x gap-y-12x p-16x grid sm:grid-cols-2">
                <SummaryColumn
                  items={SUMMARY_BOTTOM_START}
                  statement={statement}
                />
                <SummaryColumn
                  items={SUMMARY_BOTTOM_END}
                  statement={statement}
                />
              </div>

              <p className="body-base text-font-accent pt-16x border-border-subtle border-t">
                {PARTY_STATEMENT_DISCLAIMER}
              </p>

              <TableResponsiveOffline
                columns={columns}
                data={entries}
                mobile={mobile}
                variant="primary"
                className="min-w-0"
                hasPagination
                paginateLocally
                pageSize={4}
                emptyState={{ title: "گردشی ثبت نشده است" }}
              />
            </div>
          )}

          <div className="pt-12x gap-16x border-border-subtle flex flex-col-reverse border-t border-dashed sm:flex-row">
            <Button
              color="ghost"
              className="w-full"
              onPress={close}
            >
              لغو و بازگشت
            </Button>
            <Button
              className="w-full"
              onPress={handlePrint}
              isDisabled={isLoading || isError || !statement}
            >
              چاپ گردش حساب
            </Button>
          </div>
        </div>
      </ResponsiveModal>

      {mounted &&
        isOpen &&
        createPortal(
          <PartyLedgerPrintFrame
            partyName={partyName}
            statement={statement}
          />,
          document.body,
        )}
    </>
  );
}
