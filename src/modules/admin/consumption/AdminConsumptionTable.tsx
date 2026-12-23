"use client";

import Button from "st/components/Button";
import { Column, MobileCardConfig, TableResponsive } from "st/components/Table";
import { useModalRef } from "st/hooks/ModalRef";
import { formatRelativeTime } from "@/modules/admin/proactive-support/formatRelativeTime";
import AdminAiDesignDetailModal from "./AdminAiDesignDetailModal";
import AdminConsumptionUsageBar from "./AdminConsumptionUsageBar";
import {
  EMPTY_VALUE,
  type AdminAiDesignListItem,
} from "./consumption.types";

const textOrDash = (value?: string | null) => {
  const text = value?.trim();
  return text ? text : EMPTY_VALUE;
};

const lastRequestLabel = (value?: string | null) =>
  value ? formatRelativeTime(value) : EMPTY_VALUE;

const AdminConsumptionTable = () => {
  const detailRef = useModalRef();

  const openDetail = (row: AdminAiDesignListItem) => {
    if (!row.id) return;
    detailRef.current.open(row.id);
  };

  const mobileCard: MobileCardConfig<AdminAiDesignListItem> = {
    badge: () => (
      <span className="body-base text-font-neutral w-full text-center">
        {EMPTY_VALUE}
      </span>
    ),
    title: {
      field: "createdBy",
      render: ({ rowData }) => textOrDash(rowData.createdBy?.fullName),
    },
    subtitle: {
      field: "workspace",
      label: "میزکار",
      render: ({ rowData }) => textOrDash(rowData.workspace?.name),
    },
    summary: [
      {
        field: "id",
        label: "طرح اشتراک",
        render: () => EMPTY_VALUE,
      },
      {
        field: "createdAt",
        label: "آخرین درخواست",
        render: ({ rowData }) => lastRequestLabel(rowData.createdAt),
      },
      {
        type: "custom",
        cols: 2,
        render: ({ rowData }) => (
          <div className="gap-8x flex flex-col">
            <span className="caption-md text-font-neutral">
              مصرف / سهمیه ماهانه
            </span>
            <AdminConsumptionUsageBar usedTokens={rowData.totalTokens} />
          </div>
        ),
      },
    ],
    footer: ({ rowData }) => (
      <Button
        color="ghost"
        variant="outlined"
        className="w-full"
        onPress={() => openDetail(rowData)}
        aria-label={`جزئیات ${textOrDash(rowData.createdBy?.fullName)}`}
      >
        جزئیات
      </Button>
    ),
  };

  const columns: Column<AdminAiDesignListItem>[] = [
    {
      field: "createdBy",
      title: "کاربر / میزکار",
      render: ({ rowData }) => (
        <div className="gap-4x flex flex-col">
          <span className="text-font-brand body-base">
            {textOrDash(rowData.createdBy?.fullName)}
          </span>
          <span className="caption-md text-font-neutral">
            {textOrDash(rowData.workspace?.name)}
          </span>
        </div>
      ),
    },
    {
      field: "id",
      title: "طرح اشتراک",
      render: () => (
        <span className="text-font-brand body-base">{EMPTY_VALUE}</span>
      ),
    },
    {
      field: "totalTokens",
      title: "مصرف / سهمیه ماهانه",
      minWidth: 220,
      hasFullSize: true,
      render: ({ rowData }) => (
        <AdminConsumptionUsageBar usedTokens={rowData.totalTokens} />
      ),
    },
    {
      field: "createdAt",
      title: "آخرین درخواست",
      render: ({ rowData }) => lastRequestLabel(rowData.createdAt),
    },
    {
      field: "businessName",
      title: "وضعیت",
      render: () => (
        <span className="text-font-brand body-base">{EMPTY_VALUE}</span>
      ),
    },
  ];

  return (
    <>
      <TableResponsive
        columns={columns}
        mobile={mobileCard}
        emptyState={{ title: "موردی یافت نشد" }}
        onRowClick={openDetail}
      />
      <AdminAiDesignDetailModal ref={detailRef} />
    </>
  );
};

export default AdminConsumptionTable;
