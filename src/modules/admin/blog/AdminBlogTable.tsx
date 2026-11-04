"use client";
import { Column, TableResponsive } from "st/components/Table";

const AdminBlogTable = () => {
  const columns: Column<any>[] = [
    {
      title: "عنوان مقاله",
      field: "title",
    },
    {
      title: "دسته‌بندی",
      field: "category",
    },
    {
      title: "نویسنده",
      field: "author",
    },
    {
      title: "وضعیت",
      field: "status",
    },
    {
      title: "تاریخ",
      field: "date",
    },
    {
      title: "بازدید",
      field: "view",
    },
    {
      title: "عملیات",
      field: "ac",
    },
  ];

  return <TableResponsive columns={columns} />;
};

export default AdminBlogTable;
