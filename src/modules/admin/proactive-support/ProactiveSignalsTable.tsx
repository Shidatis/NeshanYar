"use client";

import PhoneLink from "@/components/PhoneLink";
import { IconCheck } from "icons";
import Badge from "st/components/Badge";
import Button from "st/components/Button";
import { Column, MobileCardConfig, TableResponsive } from "st/components/Table";
import {
  getProactiveUrgencyMeta,
  type ProactiveDashboardSignal,
} from "./proactiveSupport.types";

const callCustomer = (phone?: string) => {
  if (!phone) return;
  window.location.assign(`tel:${phone}`);
};

const ProactiveSignalsTable = () => {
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
    summary: [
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
    ],
    footer: ({ rowData }) => (
      <div className="gap-8x flex flex-col">
        <Button color="ghost" variant="outlined">
          بررسی سیگنال
        </Button>
        <Button color="success" variant="outlined">
          برطرف شد
        </Button>
        <Button
          color="ghost"
          variant="outlined"
          isDisabled={!rowData.userPhone}
          onPress={() => callCustomer(rowData.userPhone)}
        >
          تماس با مشتری
        </Button>
      </div>
    ),
  };

  const columns: Column<ProactiveDashboardSignal>[] = [
    {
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
    {
      field: "ac",
      title: "عملیات",
      render: () => (
        <div className="gap-8x flex items-center">
          <Button
            color="success"
            iconOnly
            aria-label="برطرف شد"
            icon={<IconCheck width={20} height={20} />}
          />
          <Button color="ghost" variant="outlined">
            بررسی سیگنال
          </Button>
        </div>
      ),
    },
  ];

  return <TableResponsive columns={columns} mobile={mobileCard} />;
};

export default ProactiveSignalsTable;
