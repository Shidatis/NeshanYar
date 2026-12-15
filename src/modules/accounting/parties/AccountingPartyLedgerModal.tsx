"use client";

import ModalHeader from "@/components/modals/ModalHeader";
import { useEffect, useMemo, useState } from "react";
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
import { saveBlob } from "st/hooks/useDownloadFile";
import { useToast } from "st/hooks/useToast";
import { api } from "st/lib/api";
import { formatNumber } from "st/utils/parser";
import { getTodayYmd, toJalali } from "st/utils/utils";
import type { AccountingParty } from "./parties.types";
import {
  getPartyStatementEntryKindLabel,
  PARTY_STATEMENT_DISCLAIMER,
  PARTY_STATEMENT_INTRO,
  type PartyStatement,
  type PartyStatementAmount,
  type PartyStatementEntry,
} from "./partyStatement.types";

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
    maxWidth: 140,
    render: ({ rowData }) => getPartyStatementEntryKindLabel(rowData.kind),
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
      render: ({ rowData }) => getPartyStatementEntryKindLabel(rowData.kind),
    },
  ],
};

const exportExtension = (blob: Blob) => {
  if (blob.type.includes("pdf")) return "pdf";
  if (blob.type.includes("csv")) return "csv";
  return "xlsx";
};

const toSafeFileName = (value: string) =>
  value.replace(/[#\\/:*?"<>|]/g, "").trim();

const STATEMENT_PAGE_SIZE = 5;

export default function AccountingPartyLedgerModal({
  ref,
}: {
  ref: ModalRefType;
}) {
  const { showToast } = useToast();
  const [isExporting, setIsExporting] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const { isOpen, close, payload: party } =
    useModalController<AccountingParty>({ ref });
  const partyId = party?.id ?? "";

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (isOpen) setPageNumber(1);
  }, [isOpen, partyId]);

  const { data, isLoading, isFetching, isError, refetch } =
    useApiQuery<StatementResponse>({
      url: GetApi.accountingPartyStatement.url(partyId),
      queryKey: GetApi.accountingPartyStatement.key(partyId),
      params: { page: pageNumber, limit: STATEMENT_PAGE_SIZE },
      queryOptions: { enabled: isOpen && !!partyId },
    });

  const statement = useMemo(() => unwrapStatement(data), [data]);
  const partyName =
    statement?.partyName?.trim() || party?.name?.trim() || "—";
  const entries = statement?.entries ?? [];
  const totalItems = statement?.total ?? 0;
  const showInitialLoading = isLoading && !statement;

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
  };

  const handlePrint = async () => {
    if (!partyId || isExporting) return;
    try {
      setIsExporting(true);
      const blob = await api<Blob>(
        GetApi.accountingPartyStatementExport.url(partyId),
        {
          method: "GET",
          responseType: "blob",
        },
      );
      const safeName = toSafeFileName(`گردش-حساب-${partyName}`) || "گردش-حساب";
      saveBlob(blob, `${safeName}-${getTodayYmd()}.${exportExtension(blob)}`);
    } catch (err: unknown) {
      showToast({
        type: "error",
        content:
          err instanceof Error ? err.message : "خطا در دریافت فایل گردش حساب",
        hasClose: true,
        hasCopy: false,
        duration: 3000,
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalName="accounting-party-ledger"
      desktopModalClassName="w-[960px] max-w-[96vw]"
    >
      <div className="gap-24x flex flex-col">
        <ModalHeader
          title={`گردش حساب ( ${partyName} )`}
          description={PARTY_STATEMENT_INTRO}
          onOpenChange={handleOpenChange}
        />

        {showInitialLoading ? (
          <div className="py-48x flex items-center justify-center">
            <Spinner />
          </div>
        ) : isError && !statement ? (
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
              rowKey="documentId"
              mobile={mobile}
              variant="primary"
              className="min-w-0"
              hasPagination
              paginationPlacement="inline"
              pageNumber={pageNumber}
              setPageNumber={setPageNumber}
              pageSize={STATEMENT_PAGE_SIZE}
              totalItems={totalItems}
              isLoading={isFetching}
              emptyState={{ title: "گردشی ثبت نشده است" }}
            />
          </div>
        )}

        <div className="pt-12x gap-16x border-border-subtle flex flex-col-reverse border-t border-dashed sm:flex-row">
          <Button color="ghost" className="w-full" onPress={close}>
            لغو و بازگشت
          </Button>
          <Button
            className="w-full"
            onPress={handlePrint}
            isPending={isExporting}
            isDisabled={isLoading || isError || !statement || !partyId}
          >
            چاپ گردش حساب
          </Button>
        </div>
      </div>
    </ResponsiveModal>
  );
}
