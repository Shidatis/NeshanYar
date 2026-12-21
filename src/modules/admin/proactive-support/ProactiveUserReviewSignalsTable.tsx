"use client";

import { IconCheck } from "icons";
import Badge from "st/components/Badge";
import Button from "st/components/Button";
import { Column, MobileCardConfig, TableResponsive } from "st/components/Table";
import { useModalRef } from "st/hooks/ModalRef";
import ProactiveSignalDetailModal from "./ProactiveSignalDetailModal";
import {
  getProactiveUrgencyMeta,
  type ProactiveDashboardSignal,
} from "./proactiveSupport.types";

const DesktopActions = ({ onReview }: { onReview: () => void }) => (
  <div className="gap-8x flex items-center">
    <Button
      color="success"
      iconOnly
      aria-label="برطرف شد"
      icon={<IconCheck width={20} height={20} />}
    />
    <Button color="ghost" variant="outlined" onPress={onReview}>
      بررسی سیگنال
    </Button>
  </div>
);

const ProactiveUserReviewSignalsTable = () => {
  const detailRef = useModalRef();

  const openDetail = (id: string) => {
    detailRef.current.open(id);
  };

  const mobileCard: MobileCardConfig<ProactiveDashboardSignal> = {
    badge: (row) => {
      const urgency = getProactiveUrgencyMeta(row.urgent);
      return (
        <Badge color={urgency.color} variant="outlined" className="w-full">
          {urgency.label}
        </Badge>
      );
    },
    title: {
      field: "title",
      render: ({ value }) => (
        <span className="text-font-brand">{value || "—"}</span>
      ),
    },
    subtitle: {
      field: "groupTitle",
      label: "نوع سیگنال",
    },
    summary: [
      {
        field: "openedAt",
        label: "تاریخ ثبت",
        hasDateFormatter: true,
        hasTime: true,
        cols: 2,
      },
    ],
    footer: ({ rowData }) => (
      <div className="gap-8x flex flex-col">
        <Button
          color="ghost"
          variant="outlined"
          onPress={() => openDetail(rowData.id)}
        >
          بررسی
        </Button>
        <Button color="success" variant="outlined">
          برطرف شد
        </Button>
      </div>
    ),
  };

  const columns: Column<ProactiveDashboardSignal>[] = [
    {
      field: "groupTitle",
      title: "نوع سیگنال",
    },
    {
      field: "title",
      title: "موضوع سیگنال",
    },
    {
      field: "openedAt",
      title: "تاریخ ثبت",
      hasDateFormatter: true,
      hasTime: true,
    },
    {
      field: "urgent",
      title: "اولویت رسیدگی",
      render: ({ rowData }) => {
        const urgency = getProactiveUrgencyMeta(rowData.urgent);
        return (
          <Badge color={urgency.color} variant="outlined">
            {urgency.label}
          </Badge>
        );
      },
    },
    {
      field: "ac",
      title: "عملیات",
      render: ({ rowData }) => (
        <DesktopActions onReview={() => openDetail(rowData.id)} />
      ),
    },
  ];

  return (
    <>
      <TableResponsive columns={columns} mobile={mobileCard} />
      <ProactiveSignalDetailModal ref={detailRef} />
    </>
  );
};

export default ProactiveUserReviewSignalsTable;
