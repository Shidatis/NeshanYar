"use client";
import TableMenuAction from "@/components/TableMenuAction";
import { IconForbiddenCircle } from "icons";
import { ActionMenuItem } from "st/components/ActionMenu";
import Badge from "st/components/Badge";
import Button from "st/components/Button";
import { Column, MobileCardConfig, TableResponsive } from "st/components/Table";

const AdminTicketList = () => {
  const mobileCard: MobileCardConfig<any> = {
    badge: ({ rowData }) => <Badge>dsa</Badge>,
    title: {
      field: "title",
    },
    subtitle: {
      field: "userName",
      label: "نام کاربر",
    },
    summary: [
      {
        field: "tickedCode",
        label: "شناسه تیکت",
      },
      {
        field: "category",
        label: "دسته‌بندی",
      },
      {
        type: "divider",
      },
      {
        field: "date",
        label: "تاریخ ارسال",
        hasDateFormatter: true,
      },
      {
        field: "status",
        label: "وضعیت",
      },
    ],
    footer: ({}) => (
      <div className="gap-8x flex flex-col">
        <Button color="ghost">مشاهده جزئیات</Button>
        <Button color="error">بستن تیکت</Button>
      </div>
    ),
  };

  const items: ActionMenuItem[] = [
    {
      id: "view",
      label: "مشاهده جزئیات",
    },
    {
      id: "close",
      label: "بستن تیکت",
      tone: "danger",
      icon: IconForbiddenCircle,
    },
  ];

  const columns: Column<any>[] = [
    {
      field: "title",
      title: "موضوع تیکت",
    },
    {
      field: "userName",
      title: "نام کاربر",
    },
    {
      field: "tickedCode",
      title: "شناسه تیکت",
    },
    {
      field: "category",
      title: "دسته‌بندی",
    },
    {
      field: "date",
      title: "تاریخ ارسال",
    },
    {
      field: "priority",
      title: "اولویت",
    },
    {
      field: "status",
      title: "وضعیت",
    },
    {
      field: "ac",
      title: "عملیات",
      render: ({ rowData }) => (
        <TableMenuAction items={items} ariaLabel="عملیات" />
      ),
    },
  ];

  return <TableResponsive columns={columns} mobile={mobileCard} />;
};

export default AdminTicketList;
