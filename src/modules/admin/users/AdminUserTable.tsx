"use client";
import TableMenuAction from "@/components/TableMenuAction";
import { IconUserBlock } from "icons";
import { ActionMenuItem } from "st/components/ActionMenu";
import Button from "st/components/Button";
import { Column, MobileCardConfig, TableResponsive } from "st/components/Table";

const AdminUserTable = () => {
  const mobileCard: MobileCardConfig<any> = {
    title: {
      field: "fullName",
    },
    subtitle: {
      field: "phone",
      label: "شماره تماس",
    },
    summary: [
      {
        field: "StartSubscription",
        label: "شروع اشتراک",
      },
      {
        field: "EndSubscription",
        label: "پایان اشتراک",
      },
      {
        type: "divider",
      },
      {
        field: "TypeSubscription",
        label: "نوع اشتراک",
      },
      {
        field: "paidAmount",
        label: "مبلغ پرداخت‌شده",
      },
    ],
    footer: ({ rowData }) => (
      <div className="gap-8x flex flex-col">
        <Button color="ghost">مشاهده جزئیات</Button>
        <Button color="error">مسدودسازی کاربر</Button>
      </div>
    ),
  };

  const items: ActionMenuItem[] = [
    {
      id: "view",
      label: "مشاهده جزئیات",
      onAction: () => {},
    },
    {
      id: "block",
      label: "مسدودسازی کاربر",
      tone: "danger",
      icon: IconUserBlock,
      onAction: () => {},
    },
  ];

  const columns: Column<any>[] = [
    {
      field: "fullName",
      title: "نام و نام خانوادگی",
    },
    {
      field: "phone",
      title: "شماره تماس",
    },
    {
      field: "StartSubscription",
      title: "شروع اشتراک",
    },
    {
      field: "EndSubscription",
      title: "پایان اشتراک",
    },
    {
      field: "TypeSubscription",
      title: "نوع اشتراک",
    },
    {
      field: "StatusSubscription",
      title: "وضعیت اشتراک",
    },
    {
      field: "amountPaid",
      title: "مبلغ پرداخت‌شده",
    },
    {
      field: "ac",
      title: "عملیات",
      render: ({ rowData }) => (
        <TableMenuAction items={items} ariaLabel="userTable" />
      ),
    },
  ];

  return <TableResponsive columns={columns} mobile={mobileCard} />;
};

export default AdminUserTable;
