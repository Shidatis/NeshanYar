"use client";

import Badge from "st/components/Badge";
import Button from "st/components/Button";
import { Column, MobileCardConfig, TableResponsive } from "st/components/Table";
import { useModalRef } from "st/hooks/ModalRef";
import ProactiveErrorDetailModal from "./ProactiveErrorDetailModal";
import {
  getProactiveUrgencyMeta,
  type ProactiveErrorItem,
} from "./proactiveSupport.types";

const ProactiveErrorsTable = () => {
  const detailRef = useModalRef();

  const openDetail = (id: string) => {
    detailRef.current.open(id);
  };

  const mobileCard: MobileCardConfig<ProactiveErrorItem> = {
    badge: (row) => {
      const urgency = getProactiveUrgencyMeta(row.urgent);
      return (
        <Badge color={urgency.color} variant="outlined" className="w-full">
          {urgency.label}
        </Badge>
      );
    },
    title: { field: "title" },
    subtitle: {
      field: "code",
      render: ({ value }) => (
        <span dir="ltr" className="tabular-nums">
          {value || "—"}
        </span>
      ),
    },
    summary: [
      {
        field: "lastMessage",
        label: "آخرین پیام",
        render: ({ value }) => (value ? String(value) : "—"),
        cols: 2,
      },
      {
        field: "occurrenceCount",
        label: "تعداد رخداد",
        render: ({ value }) => `${String(value ?? 0)} رخداد`,
      },
      {
        field: "affectedUserCount",
        label: "کاربران درگیر",
      },
      {
        field: "lastOccurredAt",
        label: "آخرین رخداد",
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
          کاربران درگیر
        </Button>
      </div>
    ),
  };

  const columns: Column<ProactiveErrorItem>[] = [
    {
      field: "title",
      title: "عنوان خطا",
      render: ({ rowData }) => (
        <div className="gap-2x flex min-w-0 flex-col">
          <span className="body-base text-font-default truncate">
            {rowData.title || "—"}
          </span>
          <span
            dir="ltr"
            className="caption-md text-font-neutral truncate tabular-nums text-right"
          >
            {rowData.code || "—"}
          </span>
        </div>
      ),
    },
    {
      field: "lastMessage",
      title: "آخرین پیام",
      hasTruncate: true,
    },
    {
      field: "occurrenceCount",
      title: "تعداد رخداد",
      render: ({ value }) => `${String(value ?? 0)} رخداد`,
    },
    {
      field: "affectedUserCount",
      title: "کاربران درگیر",
    },
    {
      field: "lastOccurredAt",
      title: "آخرین رخداد",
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
        <Button
          color="ghost"
          variant="outlined"
          onPress={() => openDetail(rowData.id)}
        >
          کاربران درگیر
        </Button>
      ),
    },
  ];

  return (
    <>
      <TableResponsive columns={columns} mobile={mobileCard} rowKey="id" />
      <ProactiveErrorDetailModal ref={detailRef} />
    </>
  );
};

export default ProactiveErrorsTable;
