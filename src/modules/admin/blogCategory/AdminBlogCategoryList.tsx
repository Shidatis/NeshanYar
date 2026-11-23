"use client";
import TableMenuAction from "@/components/TableMenuAction";
import { IconTrashBin } from "icons";
import Badge from "st/components/Badge";
import Button from "st/components/Button";
import { ConfirmationModal } from "st/components/Modal";
import { Column, MobileCardConfig, TableResponsive } from "st/components/Table";
import { GetApi, SendApi } from "st/constants/api";
import { useModalRef } from "st/hooks/ModalRef";
import { useApiMutation } from "st/hooks/useApi";
import AdminBlogCategoryFormModal from "./AdminBlogCategoryFormModal";

const AdminBlogCategoryList = () => {
  const deleteModalRef = useModalRef();

  const editModalRef = useModalRef();

  const { mutate: Delete, isPending: isDeleting } = useApiMutation({
    url: "",
    method: "DELETE",
    invalidateQueries: [GetApi.adminBlogCategories.key, GetApi.adminBlogs.key],
    onSuccess: () => deleteModalRef.current.close(),
  });

  const handleDeleteCategory = () =>
    Delete(
      {},
      SendApi.adminEditOrDeleteBlogCategory(deleteModalRef.current.payload),
    );

  const mobileCard: MobileCardConfig<any> = {
    badge: (row) =>
      row?.isActive ? (
        <Badge color="success">فعال</Badge>
      ) : (
        <Badge color="neutral">غیرفعال</Badge>
      ),
    title: {
      field: "title",
    },
    subtitle: {
      field: "slug",
      label: "نامک",
    },
    summary: [
      {
        field: "articleCount",
        label: "مقالات",
      },
      {
        label: "تاریخ انتشار",
        field: "createdAt",
        hasDateFormatter: true,
      },
      {
        type: "divider",
      },
    ],
    footer: ({ rowData }) => (
      <div className="gap-8x flex flex-col">
        <Button
          color="ghost"
          onPress={() => editModalRef.current.open(rowData?.id)}
          variant="outlined"
        >
          ویرایش دسته‌بندی
        </Button>
        <Button
          color="error"
          onPress={() => deleteModalRef.current.open(rowData?.id)}
        >
          حذف دسته‌بندی
        </Button>
      </div>
    ),
  };

  const columns: Column<any>[] = [
    {
      field: "title",
      title: "نام",
    },
    {
      field: "slug",
      title: "نامک",
    },
    {
      field: "articlesCount",
      title: "مقالات",
    },
    {
      field: "createdAt",
      title: "تاریخ انتشار",
      hasDateFormatter: true,
    },
    {
      field: "isActive",
      title: "وضعیت",
      render: ({ value }) =>
        value ? (
          <Badge color="success">فعال</Badge>
        ) : (
          <Badge color="neutral">غیرفعال</Badge>
        ),
    },
    {
      field: "ac",
      title: "عملیات",
      render: ({ rowData }) => (
        <TableMenuAction
          items={[
            {
              id: "edit",
              label: "ویرایش دسته‌بندی",
              onAction: () => editModalRef.current.open(rowData?.id),
            },
            {
              id: "delete",
              label: "حذف دسته‌بندی",
              tone: "danger",
              icon: IconTrashBin,
              onAction: () => deleteModalRef.current.open(rowData?.id),
            },
          ]}
          ariaLabel="عملیات دسته‌بندی"
        />
      ),
    },
  ];

  return (
    <>
      <TableResponsive
        columns={columns}
        datakey="data"
        mobile={mobileCard}
        onRowClick={(row) => editModalRef.current.open(row.id)}
      />
      <ConfirmationModal
        description="آیا از حذف این دسته‌بندی اطمینان دارید؟ با حذف آن، دسته‌بندی از سیستم حذف شده و در صورت وجود مقالات مرتبط، لازم است پیش از ادامه وضعیت آن‌ها تعیین شود."
        confirmButtonText="حذف دسته‌بندی"
        ref={deleteModalRef}
        handleSubmit={handleDeleteCategory}
        isSubmiting={isDeleting}
      />
      <AdminBlogCategoryFormModal ref={editModalRef} />
    </>
  );
};

export default AdminBlogCategoryList;
