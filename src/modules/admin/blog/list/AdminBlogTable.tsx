"use client";
import TableMenuAction from "@/components/TableMenuAction";
import { IconTrashBin } from "icons";
import { useRouter } from "next/navigation";
import { ConfirmationModal } from "st/components/Modal";
import { Column, MobileCardConfig, TableResponsive } from "st/components/Table";
import { GetApi, SendApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";
import { useModalRef } from "st/hooks/ModalRef";
import { useApiMutation } from "st/hooks/useApi";
import { BlogStatus } from "../blog.meta";
import Button from "st/components/Button";
import Badge from "st/components/Badge";
import Image from "next/image";

const AdminBlogTable = () => {
  const deleteBlogRef = useModalRef();

  const router = useRouter();

  const handleGotoBlog = (id: string) =>
    router.push(AllTab.adminBlogForm.link(id));

  const { mutate: Delete, isPending: isDeleting } = useApiMutation({
    url: "",
    method: "DELETE",
    invalidateQueries: [GetApi.adminBlogs.key],
    onSuccess: () => deleteBlogRef.current.close(),
  });

  const handleDeleteBlog = () => {
    Delete({}, SendApi.adminEditOrDeleteBlog(deleteBlogRef.current.payload));
  };

  const mobileCard: MobileCardConfig<any> = {
    badge: (row) => (
      <Badge variant="outlined" className="w-full shrink-0">
        {row.category?.title}
      </Badge>
    ),
    title: {
      field: "title",
      render: ({ value, rowData }) => (
        <div className="gap-16x flex items-center">
          <div className="rounded-8r relative h-10 w-10 overflow-hidden">
            <Image
              src={rowData?.featuredImageUrl}
              alt="featuredImageUrl"
              fill
              className="object-cover"
            />
          </div>
          <h1 className="heading-6 text-font-brand">{value}</h1>
        </div>
      ),
    },
    summary: [
      {
        field: "publishedAt",
        label: "تاریخ",
        hasDateFormatter: true,
      },
      {
        field: "status",
        label: "وضعیت",
        render: ({ value }) => BlogStatus[value],
      },
      {
        type: "divider",
      },
      {
        field: "author.fullName",
        label: "نویسنده",
      },
      {
        field: "viewCount",
        label: "بازدید",
      },
    ],
    footer: ({ rowData }) => (
      <div className="gap-8x flex flex-col">
        <Button
          color="ghost"
          variant="outlined"
          onPress={() => handleGotoBlog(rowData?.id)}
        >
          مشاهده/ویرایش مقاله
        </Button>
        <Button
          color="error"
          onPress={() => deleteBlogRef.current.open(rowData.id)}
        >
          حذف مقاله
        </Button>
      </div>
    ),
  };

  const columns: Column<any>[] = [
    {
      title: "عنوان مقاله",
      field: "title",
      hasTruncate: true,
      minWidth: 100,
    },
    {
      title: "دسته‌بندی",
      field: "category.title",
      maxWidth: 130,
    },
    {
      title: "نویسنده",
      field: "author.fullName",
      maxWidth: 130,
    },
    {
      title: "وضعیت",
      field: "status",
      render: ({ value }) => BlogStatus[value],
      maxWidth: 120,
    },
    {
      title: "تاریخ",
      field: "publishedAt",
      hasDateFormatter: true,
      maxWidth: 110,
    },
    {
      title: "بازدید",
      field: "viewsCount",
      maxWidth: 100,
    },
    {
      title: "عملیات",
      field: "ac",
      maxWidth: 70,
      render: ({ rowData }) => (
        <TableMenuAction
          items={[
            {
              id: "view",
              label: "مشاهده/ویرایش مقاله",
              onAction: () => handleGotoBlog(rowData.id),
            },
            {
              id: "delete",
              label: "حذف مقاله",
              tone: "danger",
              icon: IconTrashBin,
              onAction: () => deleteBlogRef.current.open(rowData.id),
            },
          ]}
          ariaLabel="عملیات مقالات"
        />
      ),
    },
  ];

  return (
    <>
      <TableResponsive
        columns={columns}
        mobile={mobileCard}
        onRowClick={(row) => handleGotoBlog(row.id)}
      />
      <ConfirmationModal
        ref={deleteBlogRef}
        title="حذف مقاله"
        description={
          "آیا از حذف این مقاله اطمینان دارید؟ پس از حذف، این مقاله از وب‌سایت و پنل مدیریت حذف شده و دیگر در دسترس کاربران نخواهد بود."
        }
        confirmButtonText="تایید حذف"
        titleClassName="text-font-error"
        handleSubmit={handleDeleteBlog}
        isSubmiting={isDeleting}
      />
    </>
  );
};

export default AdminBlogTable;
