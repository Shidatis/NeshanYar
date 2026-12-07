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
import { toJalali } from "st/utils/utils";
import {
  CHEQUE_STATUS_META,
  getChequeStatus,
  type AccountingCheque,
  type ChequeHistoryEntry,
} from "./cheques.types";

type HistoryResponse =
  | ChequeHistoryEntry[]
  | {
      items?: ChequeHistoryEntry[];
      data?:
        | ChequeHistoryEntry[]
        | {
            items?: ChequeHistoryEntry[];
          };
    };

const unwrapHistory = (
  response?: HistoryResponse | null,
): ChequeHistoryEntry[] => {
  if (!response) return [];
  if (Array.isArray(response)) return response;
  if (Array.isArray(response.items)) return response.items;
  if (Array.isArray(response.data)) return response.data;
  if (response.data && Array.isArray(response.data.items)) {
    return response.data.items;
  }
  return [];
};

const formatDate = (value?: string | null) => (value ? toJalali(value) : "—");

const formatAmount = (value?: number | null) =>
  value == null ? "—" : `${formatNumber(value, "en")} ریال`;

const formatStatusLabel = (value?: string | null) => {
  const status = getChequeStatus(value);
  if (status) return CHEQUE_STATUS_META[status].label;
  return value?.trim() || "—";
};

const columns: Column<ChequeHistoryEntry>[] = [
  {
    field: "date",
    title: "تاریخ",
    maxWidth: 120,
    render: ({ rowData }) => formatDate(rowData.date),
  },
  {
    field: "fromStatus",
    title: "از وضعیت",
    render: ({ rowData }) => formatStatusLabel(rowData.fromStatus),
  },
  {
    field: "toStatus",
    title: "به وضعیت",
    render: ({ rowData }) => (
      <span className="text-font-brand">
        {formatStatusLabel(rowData.toStatus)}
      </span>
    ),
  },
  {
    field: "reason",
    title: "علت",
    hasFullSize: true,
    render: ({ rowData }) => rowData.reason?.trim() || "—",
  },
];

const mobile: MobileCardConfig<ChequeHistoryEntry> = {
  title: {
    field: "date",
    render: ({ rowData }) => (
      <span className="text-font-brand">تاریخ: {formatDate(rowData.date)}</span>
    ),
  },
  summary: [
    {
      label: "از وضعیت",
      field: "fromStatus",
      render: ({ rowData }) => formatStatusLabel(rowData.fromStatus),
    },
    {
      label: "به وضعیت",
      field: "toStatus",
      render: ({ rowData }) => (
        <span className="text-font-brand">
          {formatStatusLabel(rowData.toStatus)}
        </span>
      ),
    },
    {
      label: "علت",
      field: "reason",
      cols: 2,
      render: ({ rowData }) => rowData.reason?.trim() || "—",
    },
  ],
};

export default function AccountingFundChequeHistoryModal({
  ref,
}: {
  ref: ModalRefType;
}) {
  const {
    isOpen,
    close,
    payload: cheque,
  } = useModalController<AccountingCheque>({ ref });

  const chequeId = cheque?.id ?? "";

  const { data, isLoading, isError, refetch } = useApiQuery<HistoryResponse>({
    url: GetApi.accountingChequeHistory.url(chequeId),
    queryKey: GetApi.accountingChequeHistory.key(chequeId),
    queryOptions: { enabled: isOpen && !!chequeId },
  });

  const entries = useMemo(() => unwrapHistory(data), [data]);

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
  };

  const chequeNumber = cheque?.number?.trim() || "—";

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalClassName="max-w-[700px]"
      modalName="accounting-fund-cheque-history"
    >
      <div className="gap-24x flex flex-col">
        <ModalHeader
          title={`تاریخچه چک ${chequeNumber}#`}
          description="تاریخچه تغییرات این چک را مشاهده کنید"
          onOpenChange={handleOpenChange}
        />

        <div className="bg-surface-default rounded-8r gap-24x p-16x flex flex-wrap items-center">
          <div className="gap-4x flex items-baseline">
            <span className="body-base text-font-neutral">تاریخ ثبت چک:</span>
            <span className="body-base text-font-brand">
              {formatDate(cheque?.createdAt)}
            </span>
          </div>
          <div className="gap-4x flex items-baseline">
            <span className="body-base text-font-neutral">مبلغ:</span>
            <span className="body-base text-font-brand">
              {formatAmount(cheque?.amount)}
            </span>
          </div>
        </div>

        {isLoading ? (
          <div className="py-48x flex items-center justify-center">
            <Spinner />
          </div>
        ) : isError ? (
          <div className="gap-8x flex flex-col">
            <p role="alert">خطا در دریافت تاریخچه چک.</p>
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
            emptyState={{ title: "تاریخچه‌ای برای این چک ثبت نشده است" }}
          />
        )}

        <div className="pt-12x border-border-subtle border-t border-dashed">
          <Button color="ghost" className="w-full" onPress={close}>
            بازگشت
          </Button>
        </div>
      </div>
    </ResponsiveModal>
  );
}
