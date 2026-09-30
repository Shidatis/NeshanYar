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

  return (
    <TableResponsive
      columns={columns}
      className="min-h-0 flex-1"
      emptyState={{
        // illustration:
        title: "مشتری اولت رو ثبت کن!",
        subtitle: "اطلاعات مشتریانت این بالا اضافه میشه و همیشه در دسترسه.",
        description:
          "با ثبت اولین مشتری، می‌تونی فاکتورها، تاریخچه سفارش‌ها و مشخصاتش رو یک‌جا مدیریت کنی.",
      }}
    />
  );
};

export default CustomerTable;
