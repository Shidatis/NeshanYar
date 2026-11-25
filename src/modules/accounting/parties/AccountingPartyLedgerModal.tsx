"use client";

import ModalHeader from "@/components/modals/ModalHeader";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Button from "st/components/Button";
import { ResponsiveModal } from "st/components/Modal";
import {
  TableResponsiveOffline,
  type Column,
  type MobileCardConfig,
} from "st/components/Table";
import { formatNumber } from "st/utils/parser";
import type { AccountingParty } from "./parties.types";
import {
  PARTY_LEDGER_DISCLAIMER,
  PARTY_LEDGER_ENTRIES,
  PARTY_LEDGER_INTRO,
  PARTY_LEDGER_SUMMARY,
  type PartyLedgerAmount,
  type PartyLedgerEntry,
} from "./partyLedger.mock";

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

const rial = (amount: number) => `${formatNumber(amount, "en")} ریال`;

const formatAmount = (value: PartyLedgerAmount) =>
  value === "settled" ? "تسویه" : rial(value);

const formatBalance = (row: PartyLedgerEntry) => {
  const side = row.balanceSide === "debit" ? "بدهکار" : "بستانکار";
  return `${rial(row.balance)} ${side}`;
};

type SummaryItem = {
  key: keyof typeof PARTY_LEDGER_SUMMARY;
  label: string;
};

const SUMMARY_TOP_START: SummaryItem[] = [
  { key: "netBalance", label: "مانده خالص حساب" },
  { key: "openSalesReceivables", label: "مطالبات باز فاکتورهای فروش" },
  { key: "openPurchasePayables", label: "بدهی باز فاکتورهای خرید" },
];
const SUMMARY_TOP_END: SummaryItem[] = [
  { key: "unallocatedReceipts", label: "دریافت تخصیص‌نیافته" },
  { key: "openPurchasePayablesSettled", label: "بدهی باز فاکتورهای خرید" },
];

const SUMMARY_BOTTOM_START: SummaryItem[] = [
  { key: "netSalesFromReturns", label: "فروش خالص از برگشت" },
  { key: "netPurchasesFromReturns", label: "خرید خالص از برگشت" },
  { key: "openPurchasePayablesDetail", label: "بدهی باز فاکتورهای خرید" },
];
const SUMMARY_BOTTOM_END: SummaryItem[] = [
  { key: "totalReceived", label: "جمع دریافت" },
  { key: "totalPaid", label: "جمع پرداخت" },
];

const SummaryRow = ({
  label,
  value,
}: {
  label: string;
  value: PartyLedgerAmount;
}) => (
  <div className="gap-16x flex items-baseline justify-between">
    <span className="body-base shrink-0">{label}</span>
    <span className="body-base text-end tabular-nums">
      {formatAmount(value)}
    </span>
  </div>
);

const SummaryColumn = ({ items }: { items: SummaryItem[] }) => (
  <div className="gap-12x flex flex-col">
    {items.map(({ key, label }) => (
      <SummaryRow key={key} label={label} value={PARTY_LEDGER_SUMMARY[key]} />
    ))}
  </div>
);

const columns: Column<PartyLedgerEntry>[] = [
  { field: "date", title: "تاریخ", maxWidth: 110 },
  { field: "document", title: "سند", maxWidth: 80 },
  { field: "phone", title: "شماره", maxWidth: 120 },
  {
    field: "description",
    title: "حساب / توضیحات",
    hasFullSize: true,
  },
  {
    field: "debit",
    title: "بدهکار",
    render: ({ rowData }) => rial(rowData.debit),
  },
  {
    field: "credit",
    title: "بستانکار",
    render: ({ rowData }) => rial(rowData.credit),
  },
  {
    field: "balance",
    title: "مانده",
    render: ({ rowData }) => formatBalance(rowData),
  },
];

const mobile: MobileCardConfig<PartyLedgerEntry> = {
  title: {
    field: "phone",
    render: ({ rowData }) => (
      <span className="text-font-brand">{rowData.phone}</span>
    ),
  },
  subtitle: {
    label: "تاریخ",
    field: "date",
  },
  summary: [
    {
      label: "بدهکار",
      field: "debit",
      render: ({ rowData }) => rial(rowData.debit),
    },
    {
      label: "بستانکار",
      field: "credit",
      render: ({ rowData }) => rial(rowData.credit),
    },
    { type: "divider" },
    {
      label: "مانده",
      field: "balance",
      cols: 2,
      render: ({ rowData }) => formatBalance(rowData),
    },
  ],
  expanded: [
    {
      label: "حساب / توضیحات",
      field: "description",
      cols: 2,
    },
    {
      label: "سند",
      field: "document",
    },
  ],
};

type Props = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  party: AccountingParty | null;
};

const toFileName = (value: string) =>
  value.replace(/[#\\/:*?"<>|]/g, "").trim();

/** Print-only frame: desktop table + all rows; portaled so modal/sheet chrome does not clip it. */
const PartyLedgerPrintFrame = ({ fullName }: { fullName: string }) => (
  <div data-party-ledger-print className="hidden print:block" dir="rtl">
    <style>{PRINT_CSS}</style>
    <div className="gap-16x flex flex-col">
      <div className="gap-8x flex flex-col">
        <h6 className="heading-b6">{`گردش حساب ( ${fullName} )`}</h6>
        <p className="body-base">{PARTY_LEDGER_INTRO}</p>
      </div>

      <div className="bg-surface-default grid grid-cols-2">
        <div className="p-16x">
          <SummaryColumn items={SUMMARY_TOP_START} />
        </div>
        <div className="bg-surface-subtle p-16x">
          <SummaryColumn items={SUMMARY_TOP_END} />
        </div>
      </div>

      <div className="gap-x-32x gap-y-12x p-16x grid grid-cols-2">
        <SummaryColumn items={SUMMARY_BOTTOM_START} />
        <SummaryColumn items={SUMMARY_BOTTOM_END} />
      </div>

      <p className="body-base text-font-error">{PARTY_LEDGER_DISCLAIMER}</p>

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
          {PARTY_LEDGER_ENTRIES.map((row) => (
            <tr key={row.id} className="border-border-subtle border-t">
              <td className="body-base p-8x">{row.date}</td>
              <td className="body-base p-8x">{row.document}</td>
              <td className="body-base p-8x">{row.phone}</td>
              <td className="body-base p-8x">{row.description}</td>
              <td className="body-base p-8x tabular-nums">{rial(row.debit)}</td>
              <td className="body-base p-8x tabular-nums">
                {rial(row.credit)}
              </td>
              <td className="body-base p-8x tabular-nums">
                {formatBalance(row)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export default function AccountingPartyLedgerModal({
  isOpen,
  onOpenChange,
  party,
}: Props) {
  const [mounted, setMounted] = useState(false);
  const fullName = party?.fullName?.trim() || "—";

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const handlePrint = () => {
    const previousTitle = document.title;
    const fileName = toFileName(`گردش-حساب-${fullName}`);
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
        onOpenChange={onOpenChange}
        modalName="accounting-party-ledger"
        desktopModalClassName="w-[960px] max-w-[96vw] print:hidden"
        sheetModalClassName="print:hidden"
        desktopOverlayClassName="print:hidden"
        sheetOverlayClassName="print:hidden"
      >
        <div className="gap-24x flex flex-col print:hidden">
          <ModalHeader
            title={`گردش حساب ( ${fullName} )`}
            description={PARTY_LEDGER_INTRO}
            onOpenChange={onOpenChange}
          />

          <div className="gap-16x flex flex-col">
            <div className="bg-surface-default grid sm:grid-cols-2">
              <div className="p-16x">
                <SummaryColumn items={SUMMARY_TOP_START} />
              </div>
              <div className="bg-surface-subtle p-16x">
                <SummaryColumn items={SUMMARY_TOP_END} />
              </div>
            </div>

            <div className="gap-x-32x gap-y-12x p-16x grid sm:grid-cols-2">
              <SummaryColumn items={SUMMARY_BOTTOM_START} />
              <SummaryColumn items={SUMMARY_BOTTOM_END} />
            </div>

            <p className="body-base text-font-accent pt-16x border-border-subtle border-t">
              {PARTY_LEDGER_DISCLAIMER}
            </p>

            <TableResponsiveOffline
              columns={columns}
              data={PARTY_LEDGER_ENTRIES}
              mobile={mobile}
              variant="primary"
              className="min-w-0"
              hasPagination
              paginateLocally
              pageSize={4}
              emptyState={{ title: "گردشی ثبت نشده است" }}
            />
          </div>

          <div className="pt-12x gap-16x border-border-subtle flex flex-col-reverse border-t border-dashed sm:flex-row">
            <Button
              color="ghost"
              className="w-full"
              onPress={() => onOpenChange(false)}
            >
              لغو و بازگشت
            </Button>
            <Button className="w-full" onPress={handlePrint}>
              چاپ گردش حساب
            </Button>
          </div>
        </div>
      </ResponsiveModal>

      {mounted &&
        isOpen &&
        createPortal(
          <PartyLedgerPrintFrame fullName={fullName} />,
          document.body,
        )}
    </>
  );
}
