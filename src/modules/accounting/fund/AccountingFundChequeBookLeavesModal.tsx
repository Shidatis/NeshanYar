"use client";

import ModalHeader from "@/components/modals/ModalHeader";
import { useMemo } from "react";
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
import {
  CHEQUE_STATUS_META,
  getChequeStatus,
  type AccountingChequeBook,
  type ChequeBookLeaf,
} from "./cheques.types";

type LeavesResponse =
  | ChequeBookLeaf[]
  | {
      leaves?: ChequeBookLeaf[];
      data?:
        | ChequeBookLeaf[]
        | {
            leaves?: ChequeBookLeaf[];
          };
    };

const unwrapLeaves = (response?: LeavesResponse | null): ChequeBookLeaf[] => {
  if (!response) return [];
  if (Array.isArray(response)) return response;
  if (Array.isArray(response.leaves)) return response.leaves;
  if (Array.isArray(response.data)) return response.data;
  if (response.data && Array.isArray(response.data.leaves)) {
    return response.data.leaves;
  }
  return [];
};

const formatAmount = (value?: string | number | null) => {
  if (value == null || value === "") return "—";
  const numeric = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(numeric)) return "—";
  return `${formatNumber(numeric, "en")} ریال`;
};

const formatStatus = (status?: string | null) => {
  const parsed = getChequeStatus(status);
  return parsed ? CHEQUE_STATUS_META[parsed].label : "—";
};

const columns: Column<ChequeBookLeaf>[] = [
  {
    field: "number",
    title: "شماره برگ",
    render: ({ rowData }) => rowData.number?.trim() || "—",
  },
  {
    field: "status",
    title: "وضعیت",
    render: ({ rowData }) => (
      <span className="text-font-brand">{formatStatus(rowData.status)}</span>
    ),
  },
  {
    field: "sayadId",
    title: "شناسه چک",
    render: ({ rowData }) => rowData.sayadId?.trim() || "—",
  },
  {
    field: "amount",
    title: "مبلغ",
    hasSeparator: true,
    render: ({ rowData }) => (
      <span className="text-font-brand">{formatAmount(rowData.amount)}</span>
    ),
  },
];

const mobile: MobileCardConfig<ChequeBookLeaf> = {
  title: {
    field: "number",
    render: ({ rowData }) => (
      <span className="text-font-brand">
        شماره برگ: {rowData.number?.trim() || "—"}
      </span>
    ),
  },
  subtitle: {
    field: "amount",
    render: ({ rowData }) => (
      <span className="text-font-brand">مبلغ: {formatAmount(rowData.amount)}</span>
    ),
  },
  summary: [
    {
      label: "وضعیت",
      field: "status",
      cols: 1,
      render: ({ rowData }) => formatStatus(rowData.status),
    },
    {
      label: "شناسه چک",
      field: "sayadId",
      cols: 1,
      render: ({ rowData }) => rowData.sayadId?.trim() || "—",
    },
  ],
};

export default function AccountingFundChequeBookLeavesModal({
  ref,
}: {
  ref: ModalRefType;
}) {
  const {
    isOpen,
    close,
    payload: book,
  } = useModalController<AccountingChequeBook>({ ref });

  const bookId = book?.id ?? "";

  const { data, isLoading, isError, refetch } = useApiQuery<LeavesResponse>({
    url: GetApi.accountingChequeBookLeaves.url(bookId),
    queryKey: GetApi.accountingChequeBookLeaves.key(bookId),
    queryOptions: { enabled: isOpen && !!bookId },
  });

  const leaves = useMemo(() => unwrapLeaves(data), [data]);

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
  };

  const bookTitle = book?.title?.trim() || "—";

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalClassName="max-w-[700px]"
      modalName="accounting-fund-cheque-book-leaves"
    >
      <div className="gap-24x flex flex-col">
        <ModalHeader
          title={`برگه‌های دسته چک ( ${bookTitle} )`}
          description="برگه‌های دسته‌چک را مشاهده کنید"
          onOpenChange={handleOpenChange}
        />

        {isLoading ? (
          <div className="py-48x flex items-center justify-center">
            <Spinner />
          </div>
        ) : isError ? (
          <div className="gap-8x flex flex-col">
            <p role="alert">خطا در دریافت برگه‌های دسته‌چک.</p>
            <Button onPress={() => refetch()}>تلاش مجدد</Button>
          </div>
        ) : (
          <TableResponsiveOffline
            columns={columns}
            data={leaves}
            mobile={mobile}
            rowKey="number"
            variant="primary"
            className="min-w-0"
            emptyState={{ title: "برگه‌ای برای این دسته‌چک ثبت نشده است" }}
          />
        )}

        <div className="pt-12x border-border-subtle border-t border-dashed">
          <Button color="ghost" className="w-full" onPress={close}>
            بازگشت به لیست دسته‌چک‌ها
          </Button>
        </div>
      </div>
    </ResponsiveModal>
  );
}
