import React from "react";
import { Column, TableResponsive } from "st/components/Table";

const CustomerTable = () => {
  const columns: Column<any>[] = [
    {
      field: "customerName",
      title: "نام مشتری",
    },
    {
      field: "projectCount",
      title: "تعداد پروژه",
    },
    {
      field: "lastInteraction",
      title: "آخرین تعامل",
    },
    {
      field: "createdAt",
      title: "تاریخ ثبت‌نام",
    },
    {
      field: "job",
      title: "شغل",
    },
    {
      field: "meetingMethod",
      title: "نحوه آشنایی",
    },
    {
      field: "ac",
      title: "عملیات",
    },
  ];

  return <TableResponsive columns={columns} />;
};

export default CustomerTable;
