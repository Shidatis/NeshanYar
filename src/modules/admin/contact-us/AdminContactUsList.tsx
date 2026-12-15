"use client";

import Badge from "st/components/Badge";
import Button from "st/components/Button";
import { Column, MobileCardConfig, TableResponsive } from "st/components/Table";
import { useModalRef } from "st/hooks/ModalRef";
import AdminContactUsDetailModal from "./AdminContactUsDetailModal";
import {
  getContactUsStatusMeta,
  type AdminContactUsItem,
} from "./contactUs.types";

const AdminContactUsList = () => {
  const detailRef = useModalRef();

  const openDetail = (row: AdminContactUsItem) => {
    detailRef.current.open(row);
  };

  const callCustomer = (phone: string) => {
    if (!phone) return;
    window.location.assign(`tel:${phone}`);
  };

  const mobileCard: MobileCardConfig<AdminContactUsItem> = {
    badge: (row) => {
      const status = getContactUsStatusMeta(row.isRead);
      return (
        <Badge color={status.color} variant="outlined" className="w-full">
          {status.label}
        </Badge>
      );
    },
    title: { field: "fullName" },
    subtitle: {
      field: "phone",
      label: "شماره تماس",
    },
    summary: [
      {
        field: "subjectLabel",
        label: "موضوع تماس",
      },
      {
        field: "createdAt",
        label: "زمان ثبت",
        hasDateFormatter: true,
        hasTime: true,
      },
    ],
    footer: ({ rowData }) => (
      <div className="gap-8x flex flex-col">
        <Button
          color="ghost"
          variant="outlined"
          onPress={() => openDetail(rowData)}
        >
          بررسی درخواست
        </Button>
        <Button variant="outlined" onPress={() => callCustomer(rowData.phone)}>
          تماس با مشتری
        </Button>
      </div>
    ),
  };

  const columns: Column<AdminContactUsItem>[] = [
    {
      field: "fullName",
      title: "درخواست‌دهنده",
      render: ({ value }) => (
        <span className="text-font-brand body-base">{value}</span>
      ),
    },
    {
      field: "phone",
      title: "شماره تماس",
      render: ({ value }) => (
        <span dir="ltr" className="tabular-nums">
          {value}
        </span>
      ),
    },
    {
      field: "subjectLabel",
      title: "موضوع تماس",
    },
    {
      field: "createdAt",
      title: "زمان ثبت",
      hasDateFormatter: true,
      hasTime: true,
    },
    {
      field: "isRead",
      title: "وضعیت",
      render: ({ rowData }) => {
        const status = getContactUsStatusMeta(rowData.isRead);
        return (
          <Badge color={status.color} variant="outlined">
            {status.label}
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
          onPress={() => openDetail(rowData)}
        >
          بررسی درخواست
        </Button>
      ),
    },
  ];

  return (
    <>
      <TableResponsive
        columns={columns}
        mobile={mobileCard}
        emptyState={{ title: "درخواستی یافت نشد" }}
      />
      <AdminContactUsDetailModal ref={detailRef} />
    </>
  );
};

export default AdminContactUsList;
