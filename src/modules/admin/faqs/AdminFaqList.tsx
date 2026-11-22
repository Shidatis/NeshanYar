"use client";
import { Column, TableResponsive } from "st/components/Table";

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
    },
  ];

  return (
    <>
      <TableResponsive columns={columns} />
    </>
  );
};

export default AdminFaqList;
