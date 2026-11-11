"use client";
import { ConfirmationModal } from "st/components/Modal";
import { Column, TableResponsive } from "st/components/Table";
import { useModalRef } from "st/hooks/ModalRef";

const AdminBlogTable = () => {
  const deleteBlogRef = useModalRef();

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

  return (
    <>
      <TableResponsive columns={columns} />
      <ConfirmationModal
        ref={deleteBlogRef}
        title="حذف مقاله ( چطور سفارش‌های تابلوسازی را بهتر مدیریت کنیم؟ )"
        description={
          "آیا از حذف این مقاله اطمینان دارید؟ پس از حذف، این مقاله از وب‌سایت و پنل مدیریت حذف شده و دیگر در دسترس کاربران نخواهد بود."
        }
        confirmButtonText="تایید حذف"
        titleClassName="text-font-error"
      />
    </>
  );
};

export default AdminBlogTable;
