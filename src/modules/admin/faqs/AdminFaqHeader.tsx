"use client";

import AdminFaqFormModal from "./AdminFaqFormModal";
import { IconAdd, IconDocuments } from "icons";
import Button from "st/components/Button";
import { useModalRef } from "st/hooks/ModalRef";

const AdminFaqHeader = () => {
  const createFaqRef = useModalRef();
  const openCreateModal = () => createFaqRef.current.open();

  return (
    <>
      <div className="-m-16x p-16x bg-surface-defaultWhite sticky top-0 z-50 flex shadow-sm sm:hidden">
        <Button
          iconLeft={<IconAdd />}
          className="w-full"
          onPress={openCreateModal}
        >
          افزودن سوال جدید
        </Button>
      </div>
      <div className="gap-16x flex flex-col flex-wrap justify-between sm:flex-row sm:items-center pt-16x sm:pt-0">
        <div className="gap-8x flex flex-col">
          <div className="gap-8x flex items-center">
            <IconDocuments />
            <span className="heading-b5">مدیریت سوالات متداول</span>
          </div>
          <p className="body-base">
            سوالات مرکز راهنما و وب‌سایت را ایجاد، دسته‌بندی و منتشر کنید.
          </p>
        </div>
        <div className="hidden sm:block">
          <Button iconLeft={<IconAdd />} onPress={openCreateModal}>
            افزودن سوال جدید
          </Button>
        </div>
      </div>
      <AdminFaqFormModal ref={createFaqRef} />
    </>
  );
};

export default AdminFaqHeader;
