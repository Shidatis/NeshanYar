"use client";
import AdminBlogCategoryFormModal from "./AdminBlogCategoryFormModal";
import { useModalRef } from "st/hooks/ModalRef";
import Button from "st/components/Button";
import { IconAdd } from "icons";

const CreateBlogCategory = () => {
  const createRef = useModalRef();

  return (
    <>
      <Button iconLeft={<IconAdd />} onPress={() => createRef.current.open()}>
        افزودن دسته‌بندی جدید
      </Button>
      <AdminBlogCategoryFormModal ref={createRef} />
    </>
  );
};

export default CreateBlogCategory;
