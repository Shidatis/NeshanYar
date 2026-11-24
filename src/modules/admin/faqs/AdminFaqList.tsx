"use client";
import TableMenuAction from "@/components/TableMenuAction";
import { IconTrashBin } from "icons";
import Badge from "st/components/Badge";
import { ConfirmationModal } from "st/components/Modal";
import { Column, MobileCardConfig, TableResponsive } from "st/components/Table";
import { GetApi, SendApi } from "st/constants/api";
import { useModalRef } from "st/hooks/ModalRef";
import { useApiMutation } from "st/hooks/useApi";
import AdminFaqFormModal from "./AdminFaqFormModal";
import {
  formatFaqLocations,
  getFaqCategoryLabel,
  type AdminFaq,
} from "./faq.meta";
import Button from "st/components/Button";

const AdminFaqList = () => {
  const editRef = useModalRef();
  const deleteRef = useModalRef();
  const { mutate: deleteFaq, isPending: isDeleting } = useApiMutation({
    url: "",
    method: "DELETE",
    invalidateQueries: [GetApi.adminFaqs.key],
    onSuccess: () => deleteRef.current.close(),
  });
  const edit = (id: string) => editRef.current.open(id);
  const remove = (id: string) => deleteRef.current.open(id);

  const mobileCard: MobileCardConfig<AdminFaq> = {
    badge: (row) =>
      row.category ? (
        <Badge color="neutral" className="w-full">
          {getFaqCategoryLabel(row.category)}
        </Badge>
      ) : null,
    title: { field: "question" },
    subtitle: { field: "answer" },
    summary: [
      {
        field: "displayLocations",
        label: "محل نمایش",
        render: ({ rowData }) => formatFaqLocations(rowData.displayLocations),
      },
      {
        field: "publishedAt",
        label: "تاریخ انتشار",
        hasDateFormatter: true,
      },
      { type: "divider" },
    ],
    footer: ({ rowData }) => (
      <div className="gap-8x flex flex-col">
        <Button
          color="ghost"
          variant="outlined"
          onPress={() => edit(rowData.id)}
        >
          ویرایش سوال
        </Button>
        <Button
          color="error"
          variant="outlined"
          onPress={() => remove(rowData.id)}
        >
          حذف سوال
        </Button>
      </div>
    ),
  };

  const columns: Column<AdminFaq>[] = [
    {
      field: "question",
      title: "سوال",
      render: ({ value, rowData }) => (
        <div className="gap-8x flex flex-col">
          <span className="text-font-brand body-base">{value}</span>
          <span className="text-font-neutral body-base">{rowData?.answer}</span>
        </div>
      ),
    },
    {
      field: "category",
      title: "دسته‌بندی",
      render: ({ rowData }) => getFaqCategoryLabel(rowData.category),
    },
    {
      field: "displayLocations",
      title: "محل نمایش",
      render: ({ rowData }) => formatFaqLocations(rowData.displayLocations),
      hasTruncate: true,
    },
    {
      field: "publishedAt",
      title: "تاریخ انتشار",
      hasDateFormatter: true,
    },
    {
      field: "ac",
      title: "عملیات",
      width: 110,
      render: ({ rowData }) => (
        <TableMenuAction
          items={[
            {
              id: "edit",
              label: "ویرایش سوال",
              onAction: () => edit(rowData.id),
            },
            {
              id: "delete",
              label: "حذف سوال",
              tone: "danger",
              icon: IconTrashBin,
              onAction: () => remove(rowData.id),
            },
          ]}
          ariaLabel="عملیات سوال متداول"
        />
      ),
    },
  ];

  return (
    <>
      <TableResponsive
        columns={columns}
        mobile={mobileCard}
        onRowClick={(row) => edit(row.id)}
      />
      <AdminFaqFormModal ref={editRef} />
      <ConfirmationModal
        ref={deleteRef}
        title="حذف سوال متداول"
        description="آیا از حذف این سوال مطمئن هستید؟"
        confirmButtonText="حذف سوال"
        isSubmiting={isDeleting}
        handleSubmit={() => {
          const id = deleteRef.current.payload;
          if (id) deleteFaq(undefined, SendApi.editOrDeleteFaq(id));
        }}
      />
    </>
  );
};

export default AdminFaqList;
