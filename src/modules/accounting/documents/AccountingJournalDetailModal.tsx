"use client";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import { IconCheck } from "icons";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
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
import { cn, toJalali } from "st/utils/utils";
import {
  documentAmount,
  isDocumentBalanced,
  parseAmount,
  unwrapDocument,
  type AccountingDocument,
  type AccountingDocumentLine,
} from "./documents.types";

type Props = {
  ref: ModalRefType;
};

const PRINT_CSS = `@media print {
  @page {
    size: A4;
    margin: 12mm;
  }
  body:has([data-journal-detail-print]) :not([data-journal-detail-print], [data-journal-detail-print] *, :has([data-journal-detail-print])) {
    display: none !important;
  }
  [data-journal-detail-print] {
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

const formatDateTime = (value?: string | null) => {
  if (!value) return "—";
  const parts = toJalali(value, true, true);
  return typeof parts === "string" ? parts : `${parts.date}، ${parts.time}`;
};

const formatAmount = (value?: string | number | null) => {
  const n = parseAmount(value);
  return n == null || n === 0 ? "—" : formatNumber(n, "en");
};

const formatRial = (value?: string | number | null) => {
  const n = parseAmount(value);
  return n == null ? "—" : `${formatNumber(n, "en")} ریال`;
};

const toFileName = (value: string) =>
  value.replace(/[#\\/:*?"<>|]/g, "").trim();

const MetaPair = ({ label, value }: { label: string; value: ReactNode }) => (
  <div className="gap-8x flex shrink-0 items-start justify-end whitespace-nowrap">
    <span className="body-base text-font-default">{label}</span>
    <span className="body-base text-font-brand">{value}</span>
  </div>
);

const columns: Column<AccountingDocumentLine>[] = [
  {
    field: "accountCode",
    title: "کد حساب",
    width: 120,
    render: ({ rowData }) => (
      <span className="text-font-brand">
        {rowData.accountCode?.trim() || "—"}
      </span>
    ),
  },
  {
    field: "accountName",
    title: "نام حساب",
    hasFullSize: true,
    render: ({ rowData }) => (
      <span className="text-font-brand">
        {rowData.accountName?.trim() || "—"}
      </span>
    ),
  },
  {
    field: "partyName",
    title: "شخص / بانک و صندوق",
    render: ({ rowData }) => (
      <span className="text-font-brand">
        {rowData.partyName?.trim() || "—"}
      </span>
    ),
  },
  {
    field: "debit",
    title: "بدهکار ( ریال )",
    render: ({ rowData }) => (
      <span className="text-font-brand tabular-nums">
        {formatAmount(rowData.debit)}
      </span>
    ),
  },
  {
    field: "credit",
    title: "بستانکار ( ریال )",
    render: ({ rowData }) => (
      <span className="text-font-brand tabular-nums">
        {formatAmount(rowData.credit)}
      </span>
    ),
  },
];

const mobile: MobileCardConfig<AccountingDocumentLine> = {
  title: {
    field: "accountName",
    render: ({ rowData }) => (
      <span className="text-font-brand">
        {rowData.accountName?.trim() || "—"}
      </span>
    ),
  },
  subtitle: {
    field: "accountCode",
    render: ({ rowData }) => `کد حساب: ${rowData.accountCode?.trim() || "—"}`,
  },
  summary: [
    {
      label: "شخص / بانک و صندوق",
      field: "partyName",
      cols: 2,
      render: ({ rowData }) => rowData.partyName?.trim() || "—",
    },
    {
      label: "بدهکار (ریال)",
      field: "debit",
      render: ({ rowData }) => (
        <span className="text-font-brand">{formatAmount(rowData.debit)}</span>
      ),
    },
    {
      label: "بستانکار (ریال)",
      field: "credit",
      render: ({ rowData }) => (
        <span className="text-font-brand">{formatAmount(rowData.credit)}</span>
      ),
    },
  ],
};

const JournalDetailPrintFrame = ({
  document,
}: {
  document: AccountingDocument;
}) => {
  const lines = document.lines ?? [];
  const balanced = isDocumentBalanced(document);
  const titleNumber = document.sourceNumber?.trim() || "—";

  return (
    <div data-journal-detail-print className="hidden print:block" dir="rtl">
      <style>{PRINT_CSS}</style>
      <div className="gap-16x flex flex-col">
        <div className="gap-4x flex flex-col">
          <h6 className="heading-b6">{`سند حسابداری ${titleNumber}`}</h6>
          <p className="body-base text-font-neutral">
            {document.description?.trim() || "—"}
          </p>
        </div>

        <div className="bg-surface-default rounded-8r p-16x gap-16x flex flex-wrap items-start justify-between">
          <MetaPair
            label="تاریخ:"
            value={formatDateTime(document.recordedTime || document.date)}
          />
          <MetaPair
            label="شناسه عملیات:"
            value={document.sourceNumber?.trim() || "—"}
          />
          <MetaPair
            label="نسخه:"
            value={document.revision != null ? String(document.revision) : "—"}
          />
          <MetaPair
            label="مبلغ سند:"
            value={formatRial(documentAmount(document))}
          />
        </div>

        <table className="border-border-subtle w-full border-collapse text-start">
          <thead>
            <tr className="bg-surface-brandSubtle">
              <th className="body-base p-8x font-medium">کد حساب</th>
              <th className="body-base p-8x font-medium">نام حساب</th>
              <th className="body-base p-8x font-medium">شخص / بانک و صندوق</th>
              <th className="body-base p-8x font-medium">بدهکار ( ریال )</th>
              <th className="body-base p-8x font-medium">بستانکار ( ریال )</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((row, index) => (
              <tr
                key={row.id || `${row.accountCode}-${index}`}
                className="border-border-subtle border-t"
              >
                <td className="body-base p-8x">
                  {row.accountCode?.trim() || "—"}
                </td>
                <td className="body-base p-8x">
                  {row.accountName?.trim() || "—"}
                </td>
                <td className="body-base p-8x">
                  {row.partyName?.trim() || "—"}
                </td>
                <td className="body-base p-8x tabular-nums">
                  {formatAmount(row.debit)}
                </td>
                <td className="body-base p-8x tabular-nums">
                  {formatAmount(row.credit)}
                </td>
              </tr>
            ))}
            <tr className="bg-surface-brandSubtle border-border-subtle border-t">
              <td className="body-base p-8x font-medium" colSpan={3}>
                جمع
              </td>
              <td className="body-base text-font-brand p-8x tabular-nums">
                {formatAmount(document.debitTotal)}
              </td>
              <td className="body-base text-font-brand p-8x tabular-nums">
                {formatAmount(document.creditTotal)}
              </td>
            </tr>
          </tbody>
        </table>

        <p
          className={cn(
            "body-base",
            balanced ? "text-font-brand" : "text-font-error",
          )}
        >
          {balanced
            ? "✓ جمع بدهکار و بستانکار برابر است."
            : "جمع بدهکار و بستانکار برابر نیست."}
        </p>
      </div>
    </div>
  );
};

export default function AccountingJournalDetailModal({ ref }: Props) {
  const [mounted, setMounted] = useState(false);
  const { isOpen, close, payload } = useModalController<
    Pick<AccountingDocument, "id">
  >({ ref });
  const documentId = payload?.id ?? "";

  const { data, isLoading, isError, refetch } = useApiQuery<{ data: any }>({
    url: documentId ? GetApi.accountingDocument.url(documentId) : "",
    queryKey: documentId
      ? GetApi.accountingDocument.key(documentId)
      : GetApi.accountingDocuments.key,
    queryOptions: { enabled: isOpen && Boolean(documentId) },
  });

  const document = unwrapDocument(data);
  const lines = document?.lines ?? [];
  const balanced = document ? isDocumentBalanced(document) : false;
  const titleNumber = document?.sourceNumber?.trim() || "—";

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
  };

  const handlePrint = (event?: FormEvent) => {
    event?.preventDefault();
    if (!document) return;

    const previousTitle = window.document.title;
    const fileName = toFileName(`سند-حسابداری-${titleNumber}`);
    const restore = () => {
      window.document.title = previousTitle;
      window.removeEventListener("afterprint", restore);
    };
    if (fileName) window.document.title = fileName;
    window.addEventListener("afterprint", restore);
    window.print();
  };

  return (
    <>
      <ResponsiveModal
        isOpen={isOpen}
        onOpenChange={handleOpenChange}
        modalClassName="max-w-[1000px]"
        desktopModalClassName="w-[min(1000px,96vw)] max-w-[1000px] print:hidden"
        sheetModalClassName="print:hidden"
        desktopOverlayClassName="print:hidden"
        sheetOverlayClassName="print:hidden"
        modalName="accounting-journal-detail"
      >
        <form
          className="gap-24x flex flex-col print:hidden"
          onSubmit={handlePrint}
        >
          <ModalHeader
            title={`سند حسابداری ${titleNumber}`}
            description={document?.description?.trim() || "مشاهده سند حسابداری"}
            onOpenChange={handleOpenChange}
          />

          {isLoading && !document ? (
            <div className="py-48x flex items-center justify-center">
              <Spinner />
            </div>
          ) : isError || !document ? (
            <div className="gap-8x flex flex-col">
              <p role="alert">دریافت سند حسابداری امکان‌پذیر نبود.</p>
              <Button onPress={() => refetch()}>تلاش مجدد</Button>
              <Button color="ghost" onPress={close}>
                بستن
              </Button>
            </div>
          ) : (
            <>
              <div className="gap-16x flex flex-col">
                <div className="bg-surface-default rounded-8r p-16x gap-16x flex flex-wrap items-start justify-between">
                  <MetaPair
                    label="تاریخ:"
                    value={formatDateTime(
                      document.recordedTime || document.date,
                    )}
                  />
                  <MetaPair
                    label="شناسه عملیات:"
                    value={document.sourceNumber?.trim() || "—"}
                  />
                  <MetaPair
                    label="نسخه:"
                    value={
                      document.revision != null
                        ? String(document.revision)
                        : "—"
                    }
                  />
                  <MetaPair
                    label="مبلغ سند:"
                    value={formatRial(documentAmount(document))}
                  />
                </div>

                <div className="border-border-subtle rounded-12r overflow-hidden border">
                  <TableResponsiveOffline
                    columns={columns}
                    data={lines}
                    mobile={mobile}
                    rowKey="id"
                    variant="primary"
                    className="min-w-0 border-0"
                    emptyState={{
                      title: "ردیفی برای این سند ثبت نشده است",
                    }}
                  />

                  <div className="bg-surface-brandSubtle border-border-subtle p-8x gap-16x flex items-center border-t">
                    <span className="body-base px-8x w-[120px] shrink-0 text-center">
                      جمع
                    </span>
                    <div className="gap-16x flex min-w-0 flex-1 items-center">
                      <div className="flex-1" />
                      <div className="flex-1" />
                      <span className="body-base text-font-brand p-8x flex-1 tabular-nums">
                        {formatAmount(document.debitTotal)}
                      </span>
                      <span className="body-base text-font-brand p-8x flex-1 tabular-nums">
                        {formatAmount(document.creditTotal)}
                      </span>
                    </div>
                  </div>
                </div>

                <p
                  className={cn(
                    "body-base gap-8x flex items-center",
                    balanced ? "text-font-brand" : "text-font-error",
                  )}
                >
                  <IconCheck aria-hidden="true" className="size-5 shrink-0" />
                  {balanced
                    ? "جمع بدهکار و بستانکار برابر است."
                    : "جمع بدهکار و بستانکار برابر نیست."}
                </p>
              </div>

              <ModalFooter
                onOpenChange={handleOpenChange}
                submitButtonText="چاپ / ذخیره PDF"
                cancelButtonText="بازگشت"
                actionsEnd
              />
            </>
          )}
        </form>
      </ResponsiveModal>

      {mounted &&
        isOpen &&
        document &&
        createPortal(
          <JournalDetailPrintFrame document={document} />,
          window.document.body,
        )}
    </>
  );
}
