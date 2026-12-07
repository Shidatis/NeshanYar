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
import type { AccountingCheque, ChequeEndorsement } from "./cheques.types";

type EndorsementsResponse =
  | ChequeEndorsement[]
  | {
      items?: ChequeEndorsement[];
      data?:
        | ChequeEndorsement[]
        | {
            items?: ChequeEndorsement[];
          };
    };

const unwrapEndorsements = (
  response?: EndorsementsResponse | null,
): ChequeEndorsement[] => {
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

const formatDateTime = (value?: string | null) => {
  if (!value) return "—";
  const parts = toJalali(value, true, true);
  return typeof parts === "string" ? parts : `${parts.date}، ${parts.time}`;
};

const formatAmount = (value?: string | number | null) => {
  if (value == null || value === "") return "—";
  const numeric = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(numeric)) return "—";
  return `${formatNumber(numeric, "en")} ریال`;
};

const formatText = (value?: string | null) =>
  typeof value === "string" && value.trim() ? value.trim() : "—";

const formatStatus = (isReversed?: boolean | null) =>
  isReversed ? "اصلاح‌شده" : "فعال";

const columns: Column<ChequeEndorsement>[] = [
  {
    field: "recipientPartyName",
    title: "گیرنده",
    render: ({ rowData }) => formatText(rowData.recipientPartyName),
  },
  {
    field: "date",
    title: "تاریخ",
    maxWidth: 120,
    render: ({ rowData }) => formatDate(rowData.date),
  },
  {
    field: "reason",
    title: "شرح",
    render: ({ rowData }) => (
      <span className="text-font-brand">{formatText(rowData.reason)}</span>
    ),
  },
  {
    field: "isReversed",
    title: "وضعیت",
    render: ({ rowData }) => (
      <span className="text-font-brand">{formatStatus(rowData.isReversed)}</span>
    ),
  },
  {
    field: "reverseDate",
    title: "تاریخ اصلاح",
    maxWidth: 120,
    render: ({ rowData }) => formatDate(rowData.reverseDate),
  },
  {
    field: "reverseReason",
    title: "علت",
    hasFullSize: true,
    render: ({ rowData }) => formatText(rowData.reverseReason),
  },
];

const mobile: MobileCardConfig<ChequeEndorsement> = {
  title: {
    field: "recipientPartyName",
    render: ({ rowData }) => (
      <span className="text-font-brand">
        گیرنده: {formatText(rowData.recipientPartyName)}
      </span>
    ),
  },
  summary: [
    {
      label: "تاریخ",
      field: "date",
      cols: 1,
      render: ({ rowData }) => formatDate(rowData.date),
    },
    {
      label: "شرح",
      field: "reason",
      cols: 1,
      render: ({ rowData }) => formatText(rowData.reason),
    },
    {
      label: "وضعیت",
      field: "isReversed",
      cols: 1,
      render: ({ rowData }) => formatStatus(rowData.isReversed),
    },
    {
      label: "تاریخ اصلاح",
      field: "reverseDate",
      cols: 1,
      render: ({ rowData }) => formatDate(rowData.reverseDate),
    },
    {
      label: "علت",
      field: "reverseReason",
      cols: 2,
      render: ({ rowData }) => formatText(rowData.reverseReason),
    },
  ],
};

export default function AccountingFundChequeTransferHistoryModal({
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

  const { data, isLoading, isError, refetch } =
    useApiQuery<EndorsementsResponse>({
      url: GetApi.accountingChequeEndorsements.url(chequeId),
      queryKey: GetApi.accountingChequeEndorsements.key(chequeId),
      queryOptions: { enabled: isOpen && !!chequeId },
    });

  const endorsements = useMemo(() => unwrapEndorsements(data), [data]);

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalClassName="max-w-[700px]"
      modalName="accounting-fund-cheque-transfer-history"
    >
      <div className="gap-24x flex flex-col">
        <ModalHeader
          title="تاریخچه واگذاری چک"
          description="تاریخچه واگذاری این چک را مشاهده کنید"
          onOpenChange={handleOpenChange}
        />

        <div className="bg-surface-default rounded-8r gap-24x p-16x flex flex-wrap items-center">
          <div className="gap-4x flex items-baseline">
            <span className="body-base text-font-neutral">تاریخ ثبت چک:</span>
            <span className="body-base text-font-brand">
              {formatDateTime(cheque?.createdAt)}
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
            <p role="alert">خطا در دریافت تاریخچه واگذاری چک.</p>
            <Button onPress={() => refetch()}>تلاش مجدد</Button>
          </div>
        ) : (
          <TableResponsiveOffline
            columns={columns}
            data={endorsements}
            mobile={mobile}
            rowKey="id"
            variant="primary"
            className="min-w-0"
            emptyState={{ title: "سابقه واگذاری برای این چک ثبت نشده است" }}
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
