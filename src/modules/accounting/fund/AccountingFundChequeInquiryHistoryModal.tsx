"use client";

import ModalHeader from "@/components/modals/ModalHeader";
import { useState } from "react";
import Button from "st/components/Button";
import CustomDatePicker from "st/components/Form/DatePicker/CustomDatePicker";
import { ListContainer, useListContainer } from "st/components/ListContainer";
import { ResponsiveModal } from "st/components/Modal";
import {
  SearchBar,
  TableResponsive,
  type Column,
  type MobileCardConfig,
} from "st/components/Table";
import { GetApi } from "st/constants/api";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useToast } from "st/hooks/useToast";
import { api } from "st/lib/api";
import { toJalali } from "st/utils/utils";
import {
  unwrapChequeInquiry,
  type AccountingChequeInquiry,
  type AccountingChequeInquiryResponse,
} from "./cheques.types";

const formatDate = (value?: string | null) => (value ? toJalali(value) : "—");

const formatText = (value?: string | null) => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : "—";
};

const formatCount = (value?: number | null) =>
  value == null ? "—" : String(value);

type Props = {
  ref: ModalRefType;
  onOpenResult: (inquiry: AccountingChequeInquiry) => void;
};

function InquiryHistoryFilters() {
  const { filters, setFilters } = useListContainer();

  const fromDate =
    typeof filters.fromDate === "string" ? filters.fromDate : undefined;
  const toDate =
    typeof filters.toDate === "string" ? filters.toDate : undefined;
  const search =
    typeof filters.search === "string" ? filters.search : undefined;

  return (
    <div className="gap-8x grid grid-cols-1 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)] sm:items-end">
      <SearchBar
        search={search}
        onSearchChange={(value) =>
          setFilters({ search: value || undefined }, "add")
        }
        placeholder="جستجو براساس تمام یا بخشی از کد ملی"
        className="w-full min-w-0"
        clear
      />
      <CustomDatePicker
        label="از تاریخ"
        value={fromDate}
        onChange={(value) =>
          setFilters({ fromDate: value || undefined }, "add")
        }
        hasClear
        portal
      />
      <CustomDatePicker
        label="تا تاریخ"
        value={toDate}
        onChange={(value) => setFilters({ toDate: value || undefined }, "add")}
        hasClear
        portal
      />
    </div>
  );
}

function InquiryHistoryTable({
  onOpenInfo,
  loadingId,
}: {
  onOpenInfo: (row: AccountingChequeInquiry) => void;
  loadingId: string | null;
}) {
  const columns: Column<AccountingChequeInquiry>[] = [
    {
      field: "createdAt",
      title: "زمان استعلام",
      maxWidth: 140,
      render: ({ rowData }) => (
        <span className="text-font-brand">{formatDate(rowData.createdAt)}</span>
      ),
    },
    {
      field: "nationalCode",
      title: "کد ملی",
      maxWidth: 140,
      render: ({ rowData }) => (
        <span className="text-font-brand">
          {formatText(rowData.nationalCode)}
        </span>
      ),
    },
    {
      field: "count",
      title: "تعداد",
      maxWidth: 80,
      render: ({ rowData }) => (
        <span className="text-font-brand">{formatCount(rowData.count)}</span>
      ),
    },
    {
      field: "personName",
      title: "نام",
      render: ({ rowData }) => (
        <span className="text-font-brand">
          {formatText(rowData.personName)}
        </span>
      ),
    },
    {
      field: "inquiryType",
      title: "نوع استعلام",
      render: () => <span className="text-font-brand">—</span>,
    },
    {
      field: "createdByUserId",
      title: "کاربر",
      render: () => <span className="text-font-brand">—</span>,
    },
    {
      field: "ac",
      title: "عملیات",
      maxWidth: 120,
      render: ({ rowData }) => (
        <Button
          color="ghost"
          className="min-w-24"
          isPending={loadingId === rowData.id}
          onPress={() => onOpenInfo(rowData)}
        >
          اطلاعات
        </Button>
      ),
    },
  ];

  const mobile: MobileCardConfig<AccountingChequeInquiry> = {
    title: {
      field: "nationalCode",
      render: ({ rowData }) => (
        <span className="text-font-brand">
          کدملی: {formatText(rowData.nationalCode)}
        </span>
      ),
    },
    subtitle: {
      label: "زمان استعلام",
      field: "createdAt",
      render: ({ rowData }) => formatDate(rowData.createdAt),
    },
    summary: [
      {
        label: "نام",
        field: "personName",
        cols: 1,
        render: ({ rowData }) => formatText(rowData.personName),
      },
      {
        label: "تعداد",
        field: "count",
        cols: 1,
        render: ({ rowData }) => formatCount(rowData.count),
      },
      {
        label: "نوع استعلام",
        field: "inquiryType",
        cols: 1,
        render: () => "—",
      },
      {
        label: "کاربر",
        field: "createdByUserId",
        cols: 1,
        render: () => "—",
      },
    ],
    footer: ({ rowData }) => (
      <Button
        color="ghost"
        variant="outlined"
        className="w-full"
        isPending={loadingId === rowData.id}
        onPress={() => onOpenInfo(rowData)}
      >
        اطلاعات
      </Button>
    ),
  };

  return (
    <TableResponsive
      columns={columns}
      mobile={mobile}
      datakey="data.items"
      totalItemsKey="data.total"
      rowKey="id"
      className="min-w-0"
      emptyState={{ title: "هنوز استعلامی ثبت نشده است" }}
    />
  );
}

export default function AccountingFundChequeInquiryHistoryModal({
  ref,
  onOpenResult,
}: Props) {
  const { isOpen, close } = useModalController({ ref });
  const { showToast } = useToast();
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
  };

  const openInfo = async (row: AccountingChequeInquiry) => {
    if (!row.id || loadingId) return;
    setLoadingId(row.id);
    try {
      const response = await api<AccountingChequeInquiryResponse>(
        GetApi.accountingChequeInquiryHistoryDetail.url(row.id),
        { method: "GET" },
      );
      const detail = unwrapChequeInquiry(response);
      if (!detail) {
        showToast({
          type: "error",
          content: "جزئیات استعلام دریافت نشد",
          hasClose: true,
          hasCopy: false,
          duration: 3000,
        });
        return;
      }
      onOpenResult(detail);
    } catch (error: any) {
      showToast({
        type: "error",
        content: error?.message || "خطا در دریافت جزئیات استعلام",
        hasClose: true,
        hasCopy: false,
        duration: 3000,
      });
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalClassName="max-w-[1100px]"
      modalName="accounting-fund-cheque-inquiry-history"
    >
      <div className="gap-24x flex flex-col">
        <ModalHeader
          title="تاریخچه استعلام چک برگشتی"
          description="تاریخچه استعلام برای چک‌های برگشتی را مشاهده کنید"
          onOpenChange={handleOpenChange}
        />

        <ListContainer
          url={GetApi.accountingChequeInquiryHistory.url}
          queryKey={GetApi.accountingChequeInquiryHistory.key}
          enabled={isOpen}
          defaultPageSize={10}
        >
          <div className="gap-16x flex flex-col">
            <InquiryHistoryFilters />
            <InquiryHistoryTable onOpenInfo={openInfo} loadingId={loadingId} />
          </div>
        </ListContainer>

        <div className="pt-12x border-border-subtle border-t border-dashed">
          <Button color="ghost" className="w-full sm:w-auto" onPress={close}>
            بازگشت
          </Button>
        </div>
      </div>
    </ResponsiveModal>
  );
}
