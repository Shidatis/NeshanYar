import PhoneLink from "@/components/PhoneLink";
import TableMenuAction from "@/components/TableMenuAction";
import { IconTrashBin } from "icons";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useRef, useState } from "react";
import Button from "st/components/Button";
import { ConfirmationModal, ConfirmationModalRef } from "st/components/Modal";
import { Column, MobileCardConfig, TableResponsive } from "st/components/Table";
import { GetApi, SendApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";
import { useApiMutation } from "st/hooks/useApi";
import { toSearchParamsFull } from "st/lib/api";
import { formatNumber } from "st/utils/parser";
import { toJalali } from "st/utils/utils";
import { cn } from "tailwind-variants";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";
import { useNotifyPlanLock } from "@/modules/dashboard/subscription/planLockNotice";

type CustomerRow = {
  id: string;
  fullName: string;
  primaryPhone?: string;
  projectCount?: number;
  salesOpportunityCount?: number;
  lastInteractionAt?: string | null;
  lastInteractionNote?: string | null;
  createdAt?: string;
  jobCategory?: { label?: string } | null;
  referralSource?: { label?: string } | null;
};

const projectCountLabel = (count: number) =>
  count > 0 ? `${formatNumber(count)} پروژه` : "بدون پروژه";

const opportunityCountLabel = (count: number) =>
  count > 0 ? `${formatNumber(count)} فرصت فروش` : "بدون فرصت فروش";

const ProjectOpportunityCell = ({ row }: { row: CustomerRow }) => {
  const projects = row.projectCount ?? 0;
  const opportunities = row.salesOpportunityCount ?? 0;

  return (
    <div className="gap-8x flex items-center justify-start">
      <span
        className={projects > 0 ? "text-font-success" : "text-font-neutral"}
      >
        {projectCountLabel(projects)}
      </span>
      <span className="text-font-neutral">/</span>
      <Link
        className={cn(
          "hover:underline",
          opportunities > 0 ? "text-font-success" : "text-font-neutral",
        )}
        href={
          AllTab.customerDetail.link(row.id) +
          toSearchParamsFull({ tab: "sales" })
        }
      >
        {opportunityCountLabel(opportunities)}
      </Link>
    </div>
  );
};

const CustomerIdentityCell = ({ row }: { row: CustomerRow }) => (
  <div className="flex min-w-0 flex-col text-start">
    <span
      className="body-base text-font-brand truncate"
      title={row.fullName || undefined}
    >
      {row.fullName || "—"}
    </span>
    <span className="body-xs text-font-neutral truncate">
      <PhoneLink phone={row.primaryPhone} />
    </span>
  </div>
);

const LastInteractionCell = ({ row }: { row: CustomerRow }) => {
  const date = row.lastInteractionAt ? toJalali(row.lastInteractionAt) : "—";
  const note = row.lastInteractionNote?.trim();

  return (
    <div className="flex min-w-0 flex-col text-start">
      <span className="body-base text-font-brand">{date}</span>
      {note ? (
        <span className="body-xs text-font-neutral truncate" title={note}>
          {note}
        </span>
      ) : null}
    </div>
  );
};

const CustomerTable = () => {
  const router = useRouter();
  const { canOperate } = usePlanAccess();
  const canWriteCrm = canOperate("crm");
  const notifyPlanLock = useNotifyPlanLock();
  const deleteCustomerRef = useRef<ConfirmationModalRef>(null);
  const [customerToDelete, setCustomerToDelete] = useState<CustomerRow | null>(
    null,
  );

  const { mutate: deleteCustomer, isPending: isDeleting } = useApiMutation({
    url: SendApi.customerEd(""),
    method: "DELETE",
    invalidateQueries: [
      GetApi.customers.key,
      GetApi.customersSummary.key,
      GetApi.salesOp.key,
      GetApi.salesOpSummary.key,
    ],
    onSuccess: () => {
      setCustomerToDelete(null);
      deleteCustomerRef.current.close();
    },
    successMessage: "حذف با موفقیت انجام گرفت",
  });

  const handleViewProfile = (rowData: CustomerRow) => {
    router.push(`${AllTab.customers.link}/${rowData.id}`);
  };

  const handleDeleteProfile = (rowData: CustomerRow) => {
    if (!canWriteCrm) {
      notifyPlanLock?.("crm");
      return;
    }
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
      hasFullSize: true,
      render: ({ rowData }) => <CustomerIdentityCell row={rowData} />,
    },
    {
      field: "projectCount",
      title: "تعداد پروژه / فرصت فروش",
      hasFullSize: true,
      render: ({ rowData }) => <ProjectOpportunityCell row={rowData} />,
    },
    {
      field: "lastInteractionAt",
      title: "آخرین تعامل",
      hasFullSize: true,
      responsive: {
        hideBelow: "xl",
      },
      maxWidth: 120,
      render: ({ rowData }) => <LastInteractionCell row={rowData} />,
    },
    {
      field: "createdAt",
      title: "تاریخ ثبت‌نام",
      hasDateFormatter: true,
      maxWidth: 120,
    },
    {
      field: "jobCategory.label",
      title: "شغل",
      responsive: {
        hideBelow: "xl",
      },
    },
    {
      field: "referralSource.label",
      title: "نحوه آشنایی",
      responsive: {
        hideBelow: "xl",
      },
    },
    {
      field: "ac",
      title: "عملیات",
      hasFullSize: true,
      width: 120,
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
              planLocked: !canWriteCrm, planFeature: "crm",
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
      render: ({ rowData }) => <PhoneLink phone={rowData.primaryPhone} />,
      label: "شماره تماس",
    },
    summary: [
      {
        label: "تعداد پروژه / فرصت فروش",
        field: "projectCount",
        cols: 2,
        render: ({ rowData }) => <ProjectOpportunityCell row={rowData} />,
      },
      {
        type: "divider",
      },
      {
        label: "تاریخ ثبت‌نام",
        field: "createdAt",
        cols: 2,
        hasDateFormatter: true,
      },
    ],
    expanded: [
      {
        label: "آخرین تعامل",
        field: "lastInteractionAt",
        cols: 2,
        render: ({ rowData }) => <LastInteractionCell row={rowData} />,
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
          planLocked={!canWriteCrm} planFeature="crm"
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
        onRowClick={handleViewProfile}
        columns={columns}
        className="min-h-0 min-w-0 flex-1"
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
