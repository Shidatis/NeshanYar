"use client";

import PhoneLink from "@/components/PhoneLink";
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

type Variant = "all" | "category";

type Props = {
  variant?: Variant;
};

const callCustomer = (phone?: string) => {
  if (!phone) return;
  window.location.assign(`tel:${phone}`);
};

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

const ProactiveSignalsTable = ({ variant = "all" }: Props) => {
  const detailRef = useModalRef();
  const isCategory = variant === "category";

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
      field: "userName",
      render: ({ value }) => (
        <span className="text-font-brand">کاربر: {value || "—"}</span>
      ),
    },
    subtitle: {
      field: "workspaceName",
      label: "میزکار",
    },
    summary: isCategory
      ? [
          {
            field: "lastSeenAt",
            label: "تاریخ",
            hasDateFormatter: true,
            hasTime: true,
          },
          {
            field: "userPhone",
            label: "شماره تماس کاربر",
            render: ({ value }) => <PhoneLink phone={value} />,
          },
        ]
      : [
          {
            field: "groupTitle",
            label: "نوع سیگنال",
          },
          {
            field: "title",
            label: "موضوع سیگنال",
          },
          {
            field: "openedAt",
            label: "تاریخ ثبت",
            hasDateFormatter: true,
            hasTime: true,
          },
        ],
    footer: ({ rowData }) => (
      <div className="gap-8x flex flex-col">
        <Button
          color="ghost"
          variant="outlined"
          onPress={() => openDetail(rowData.id)}
        >
          بررسی سیگنال
        </Button>
        <Button color="success" variant="outlined">
          برطرف شد
        </Button>
        {isCategory ? (
          <Button
            color="info"
            variant="outlined"
            isDisabled={!rowData.userPhone}
            onPress={() => callCustomer(rowData.userPhone)}
          >
            تماس با مشتری
          </Button>
        ) : null}
      </div>
    ),
  };

  const userColumn: Column<ProactiveDashboardSignal> = {
    field: "userName",
    title: "کاربر / میزکار",
    render: ({ rowData }) => (
      <div className="gap-2x flex min-w-0 flex-col">
        <span className="body-base text-font-brand truncate">
          {rowData.userName || "—"}
        </span>
        <span className="caption-md text-font-neutral truncate">
          {rowData.workspaceName || "—"}
        </span>
      </div>
    ),
  };

  const priorityColumn: Column<ProactiveDashboardSignal> = {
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
  };

  const actionsColumn: Column<ProactiveDashboardSignal> = {
    field: "ac",
    title: "عملیات",
    render: ({ rowData }) => (
      <DesktopActions onReview={() => openDetail(rowData.id)} />
    ),
  };

  const allColumns: Column<ProactiveDashboardSignal>[] = [
    userColumn,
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
    priorityColumn,
    actionsColumn,
  ];

  const categoryColumns: Column<ProactiveDashboardSignal>[] = [
    userColumn,
    priorityColumn,
    {
      field: "lastSeenAt",
      title: "تاریخ",
      hasDateFormatter: true,
      hasTime: true,
    },
    {
      field: "userPhone",
      title: "شماره تماس کاربر",
      render: ({ value }) => <PhoneLink phone={value} />,
    },
    actionsColumn,
  ];

  return (
    <>
      <TableResponsive
        columns={isCategory ? categoryColumns : allColumns}
        mobile={mobileCard}
      />
      <ProactiveSignalDetailModal ref={detailRef} />
    </>
  );
};

export default ProactiveSignalsTable;
