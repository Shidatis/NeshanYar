"use client";
import TableMenuAction from "@/components/TableMenuAction";
import { IconTrashBin } from "icons";
import Badge from "st/components/Badge";
import Button from "st/components/Button";
import { Column, MobileCardConfig, TableResponsive } from "st/components/Table";

const AdminFaqList = () => {
  const columns: Column<any>[] = [
    {
      field: "title",
      title: "سوال",
    },
    {
      field: "category",
      title: "دسته‌بندی",
    },
    {
      field: "showPlace",
      title: "محل نمایش",
    },
    {
      field: "publishedAt",
      title: "تاریخ انتشار",
    },
    {
      field: "ac",
      title: "عملیات",
      render: ({}) => (
        <TableMenuAction
          items={[
            {
              id: "edit",
              label: "ویرایش سوال",
            },
            {
              id: "delete",
              label: "حذف سوال",
              tone: "danger",
              icon: IconTrashBin,
            },
          ]}
          ariaLabel="faq-action"
        />
      ),
    },
  ];

  const mobileCard: MobileCardConfig<any> = {
    badge: () => <Badge color="neutral"></Badge>,
    title: {
      field: "title",
    },
    subtitle: {
      field: "description",
    },
    summary: [
      {
        field: "displayLocation",
        label: "محل نمایس",
      },
      {
        field: "publishedAt",
        label: "تاریخ انتشار",
      },
      {
        type: "divider",
      },
    ],
    footer: () => (
      <div className="gap-8x flex flex-col">
        <Button color="ghost" value="outlined">
          ویرایش سوال
        </Button>
        <Button color="error" value="outlined">
          حذف سوال
        </Button>
      </div>
    ),
  };

  return (
    <>
      <TableResponsive columns={columns} mobile={mobileCard} />
    </>
  );
};

export default AdminFaqList;
