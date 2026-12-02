"use client";

import ModalHeader from "@/components/modals/ModalHeader";
import Button from "st/components/Button";
import { ResponsiveModal } from "st/components/Modal";
import {
  TableResponsiveOffline,
  type Column,
  type MobileCardConfig,
} from "st/components/Table";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { formatNumber } from "st/utils/parser";
import {
  CHEQUE_STATUS_META,
  getChequeStatus,
  type AccountingChequeBook,
  type ChequeBookLeaf,
} from "./cheques.types";

const formatAmount = (value?: number | null) =>
  value == null ? "—" : `${formatNumber(value, "en")} ریال`;

const formatStatusLabel = (value?: string | null) => {
  const status = getChequeStatus(value);
  if (status) return CHEQUE_STATUS_META[status].label;
  return value?.trim() || "—";
};

const columns: Column<ChequeBookLeaf>[] = [
  {
    field: "leafNumber",
    title: "شماره برگ",
    render: ({ rowData }) => rowData.leafNumber?.trim() || "—",
  },
  {
    field: "status",
    title: "وضعیت",
    render: ({ rowData }) => formatStatusLabel(rowData.status),
  },
  {
    field: "chequeId",
    title: "شناسه چک",
    render: ({ rowData }) => rowData.chequeId?.trim() || "—",
  },
  {
    field: "amount",
    title: "مبلغ",
    render: ({ rowData }) => (
      <span className="text-font-brand">{formatAmount(rowData.amount)}</span>
    ),
  },
];

const mobile: MobileCardConfig<ChequeBookLeaf> = {
  title: {
    field: "leafNumber",
    render: ({ rowData }) => (
      <span className="text-font-brand">
        شماره برگ: {rowData.leafNumber?.trim() || "—"}
      </span>
    ),
  },
  subtitle: {
    field: "amount",
    render: ({ rowData }) => `مبلغ: ${formatAmount(rowData.amount)}`,
  },
  summary: [
    {
      label: "وضعیت",
      field: "status",
      render: ({ rowData }) => formatStatusLabel(rowData.status),
    },
    {
      label: "شناسه چک",
      field: "chequeId",
      render: ({ rowData }) => rowData.chequeId?.trim() || "—",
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

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
  };

  const bookTitle = book?.title?.trim() || "—";
  const leaves: ChequeBookLeaf[] = [];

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

        <TableResponsiveOffline
          columns={columns}
          data={leaves}
          mobile={mobile}
          rowKey="id"
          variant="primary"
          className="min-w-0"
          emptyState={{ title: "برگه‌ای برای این دسته‌چک ثبت نشده است" }}
        />

        <div className="pt-12x border-border-subtle border-t border-dashed">
          <Button color="ghost" className="w-full" onPress={close}>
            بازگشت به لیست دسته‌چک‌ها
          </Button>
        </div>
      </div>
    </ResponsiveModal>
  );
}
