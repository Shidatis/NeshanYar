import TableMenuAction from "@/components/TableMenuAction";
import { IconTrashBin } from "icons";
import { useRouter } from "next/navigation";
import React, { useRef, useState } from "react";
import Button from "st/components/Button";
import { ConfirmationModal, ConfirmationModalRef } from "st/components/Modal";
import { Column, MobileCardConfig, TableResponsive } from "st/components/Table";
import { GetApi, SendApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";
import { useApiMutation } from "st/hooks/useApi";
import { formatNumber } from "st/utils/parser";
import { toJalali } from "st/utils/utils";

type CustomerRow = {
  id: string;
  fullName: string;
  primaryPhone?: string;
  projectCount?: number;
  salesOpportunityCount?: number;
  lastInteractionAt?: string | null;
  createdAt?: string;
  jobCategory?: { label?: string } | null;
  referralSource?: { label?: string } | null;
};

const projectCountLabel = (row: CustomerRow) =>
  `${formatNumber(row.projectCount ?? 0)} / ${formatNumber(row.salesOpportunityCount ?? 0)}`;

const formatDate = (value?: string | null) => (value ? toJalali(value) : "---");

const CustomerTable = () => {
  const router = useRouter();
  const deleteCustomerRef = useRef<ConfirmationModalRef>(null);
  const [customerToDelete, setCustomerToDelete] = useState<CustomerRow | null>(
    null,
  );

  const { mutate: deleteCustomer, isPending: isDeleting } = useApiMutation({
    url: SendApi.customerEd(""),
    method: "DELETE",
    invalidateQueries: [GetApi.customers.key, GetApi.customersSummary.key],
    onSuccess: () => {
      setCustomerToDelete(null);
      deleteCustomerRef.current.close();
    },
    successMessage: "حدف با موفقیت انجام گرفت",
  });

  const handleViewProfile = (rowData: CustomerRow) => {
    router.push(`${AllTab.customers.link}/${rowData.id}`);
  };

  const handleDeleteProfile = (rowData: CustomerRow) => {
    setCustomerToDelete(rowData);
    deleteCustomerRef.current?.open();
  };

  const handleConfirmDelete = () => {
    if (!customerToDelete?.id) return;
    deleteCustomer(undefined, SendApi.customerEd(customerToDelete.id));
  };

  const columns: Column<CustomerRow>[] = [
    {
      field: "fullName",
      title: "نام مشتری",
    },
    {
      field: "projectCount",
      title: "تعداد پروژه / فرصت فروش",
      render: ({ rowData }) => projectCountLabel(rowData),
    },
    {
      field: "lastInteractionAt",
      title: "آخرین تعامل",
      hasDateFormatter: true,
      responsive: {
        hideBelow: "lg",
      },
    },
    {
      field: "createdAt",
      title: "تاریخ ثبت‌نام",
      hasDateFormatter: true,
    },
    {
      field: "jobCategory.label",
      title: "شغل",
      maxWidth: 150,
      responsive: {
        hideBelow: "lg",
      },
    },
    {
      field: "referralSource.label",
      title: "نحوه آشنایی",
      responsive: {
        hideBelow: "lg",
      },
    },
    {
      field: "ac",
      title: "عملیات",
      hasFullSize: true,
      render: ({ rowData }) => (
        <TableMenuAction
          items={[
            {
              id: "view-edit",
              label: "مشاهده/ ویرایش پروفایل",
              onAction: () => handleViewProfile(rowData),
            },
            {
              id: "delete",
              label: "حذف پروفایل کاربر",
              tone: "danger",
              icon: IconTrashBin,
              onAction: () => handleDeleteProfile(rowData),
            },
          ]}
          ariaLabel="customer-action"
        />
      ),
    },
  ];

  const mobileCard: MobileCardConfig<CustomerRow> = {
    title: {
      field: "fullName",
    },
    subtitle: {
      field: "primaryPhone",
      label: "شماره تماس",
    },
    summary: [
      {
        label: "تعداد پروژه / فرصت فروش",
        field: "projectCount",
        cols: 2,
        render: ({ rowData }) => projectCountLabel(rowData),
      },
      {
        type: "divider",
      },
      {
        label: "تاریخ ثبت‌نام",
        field: "createdAt",
        cols: 2,
        render: ({ value }) => formatDate(value as string | null | undefined),
      },
    ],
    expanded: [
      {
        label: "آخرین تعامل",
        field: "lastInteractionAt",
        cols: 2,
        render: ({ value }) => formatDate(value as string | null | undefined),
      },
      {
        type: "divider",
      },
      {
        label: "شغل",
        render: ({ rowData }) => rowData.jobCategory?.label || "—",
      },
      {
        label: "نحوه آشنایی",
        render: ({ rowData }) => rowData.referralSource?.label || "—",
      },
    ],
    footer: ({ rowData }) => (
      <div className="gap-4x flex flex-col">
        <Button onPress={() => handleViewProfile(rowData)}>
          مشاهده/ویرایش پروفایل کاربر
        </Button>
        <Button
          color="error"
          variant="outlined"
          onPress={() => handleDeleteProfile(rowData)}
        >
          حذف پروفایل کاربر
        </Button>
      </div>
    ),
  };

  return (
    <>
      <TableResponsive
        columns={columns}
        className="min-h-0 flex-1"
        emptyState={{
          title: "مشتری اولت رو ثبت کن!",
          subtitle: "اطلاعات مشتریانت این بالا اضافه میشه و همیشه در دسترسه.",
          description:
            "با ثبت اولین مشتری، می‌تونی فاکتورها، تاریخچه سفارش‌ها و مشخصاتش رو یک‌جا مدیریت کنی.",
        }}
        mobile={mobileCard}
      />
      <ConfirmationModal
        ref={deleteCustomerRef}
        title={`شما در حال حذف مشتری ( ${customerToDelete?.fullName ?? ""} ) هستید.`}
        description="در صورت تایید، تمام پروژه‌ها، اطلاعات و فرصت‌های فروش به طور کامل از بین رفته و قابل بازگشت نیست. از انجام این عملیات اطمینان حاصل فرمایید."
        confirmButtonText="تایید حذف"
        isSubmiting={isDeleting}
        handleSubmit={handleConfirmDelete}
      />
    </>
  );
};

export default CustomerTable;
