"use client";

import Badge from "st/components/Badge";
import Button from "st/components/Button";
import { Column, MobileCardConfig, TableResponsive } from "st/components/Table";
import { useModalRef } from "st/hooks/ModalRef";
import AdminSmsMessageDetailModal from "./AdminSmsMessageDetailModal";
import {
  getAdminSmsReviewStatusColor,
  type AdminSmsMessageItem,
} from "./smsMessages.types";

const AdminSmsMessagesList = () => {
  const detailRef = useModalRef();

  const openDetail = (row: AdminSmsMessageItem) => {
    detailRef.current.open(row);
  };

  const mobileCard: MobileCardConfig<AdminSmsMessageItem> = {
    badge: (row) => (
      <Badge
        color={getAdminSmsReviewStatusColor(row.reviewStatus)}
        variant="outlined"
        className="w-full"
      >
        {row.reviewStatusLabel}
      </Badge>
    ),
    title: { field: "body" },
    summary: [
      {
        field: "userName",
        label: "کاربر",
      },
      {
        field: "workspaceName",
        label: "میزکار",
      },
      {
        field: "createdAt",
        label: "تاریخ ارسال",
        hasDateFormatter: true,
        hasTime: true,
      },
    ],
    footer: ({ rowData }) => (
      <Button
        color="ghost"
        variant="outlined"
        className="w-full"
        onPress={() => openDetail(rowData)}
      >
        {rowData.reviewStatus === "pending" ? "بررسی درخواست" : "جزئیات"}
      </Button>
    ),
  };

  const columns: Column<AdminSmsMessageItem>[] = [
    {
      field: "body",
      title: "متن پیام",
      render: ({ value }) => (
        <span className="body-base line-clamp-2 whitespace-normal">
          {value || "—"}
        </span>
      ),
    },
    {
      field: "userName",
      title: "کاربر",
      render: ({ value }) => (
        <span className="text-font-brand body-base">{value || "—"}</span>
      ),
    },
    {
      field: "workspaceName",
      title: "میزکار",
      render: ({ value }) => (
        <span className="text-font-brand body-base">{value || "—"}</span>
      ),
    },
    {
      field: "createdAt",
      title: "تاریخ ارسال",
      hasDateFormatter: true,
    },
    {
      field: "reviewStatus",
      title: "وضعیت",
      render: ({ rowData }) => (
        <Badge
          color={getAdminSmsReviewStatusColor(rowData.reviewStatus)}
          variant="outlined"
        >
          {rowData.reviewStatusLabel}
        </Badge>
      ),
    },
    {
      field: "ac",
      title: "عملیات",
      render: ({ rowData }) => (
        <Button
          color="ghost"
          variant="outlined"
          onPress={() => openDetail(rowData)}
        >
          بررسی
        </Button>
      ),
    },
  ];

  return (
    <>
      <TableResponsive columns={columns} mobile={mobileCard} />
      <AdminSmsMessageDetailModal ref={detailRef} />
    </>
  );
};

export default AdminSmsMessagesList;
