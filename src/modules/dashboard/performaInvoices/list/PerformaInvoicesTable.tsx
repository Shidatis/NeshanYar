"use client";

import PhoneLink from "@/components/PhoneLink";
import TableMenuAction from "@/components/TableMenuAction";
import { IconTrashBin } from "icons";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ActionMenuItem } from "st/components/ActionMenu";
import Button from "st/components/Button";
import { ConfirmationModal, ConfirmationModalRef } from "st/components/Modal";
import { Column, MobileCardConfig, TableResponsive } from "st/components/Table";
import { proformaDetailHref } from "@/modules/dashboard/opportunity/details/OpportunityProformas";
import { GetApi, SendApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";
import { useApiMutation } from "st/hooks/useApi";
import { formatNumber } from "st/utils/parser";
import ProformaStatusBadge from "../ProformaStatusBadge";
import type { ProformaListItem } from "../proforma.types";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";
import { lockWriteActions } from "@/modules/dashboard/subscription/lockWriteActions";

const toman = (value: number) => `${formatNumber(value)} تومان`;

export const BrandText = ({ children }: { children: string }) => (
  <span className="text-font-brand">{children}</span>
);

const CustomerCell = ({ row }: { row: ProformaListItem }) => (
  <div className="flex min-w-0 flex-col text-start">
    <span
      className="body-base text-font-default truncate"
      title={row?.customer?.fullName}
    >
      {row?.customer?.fullName}
    </span>
    <span className="body-xs text-font-neutral truncate">
      <PhoneLink phone={row?.customer?.primaryPhone} />
    </span>
  </div>
);

const PerformaInvoicesTable = () => {
  const router = useRouter();
  const { canOperate } = usePlanAccess();
  const canWriteCrm = canOperate("crm");
  const deleteRef = useRef<ConfirmationModalRef>(null);
  const [proformaToDelete, setProformaToDelete] =
    useState<ProformaListItem | null>(null);

  const { mutate: deleteProforma, isPending: isDeleting } = useApiMutation({
    url: SendApi.proforma(""),
    method: "DELETE",
    invalidateQueries: [GetApi.proformas.key],
    onSuccess: () => {
      setProformaToDelete(null);
      deleteRef.current?.close();
    },
    successMessage: "حذف با موفقیت انجام گرفت",
  });

  const { mutate: sendProforma, isPending: isSending } = useApiMutation({
    url: SendApi.sendProforma(""),
    invalidateQueries: [GetApi.proformas.key],
    successMessage: "پیش‌فاکتور برای مشتری ارسال شد",
  });

  const handleSend = (row: ProformaListItem) => {
    if (isSending) return;
    sendProforma(undefined, SendApi.sendProforma(row.id));
  };

  const editLink = (id: string) =>
    `${AllTab.performaInvoicesForm.link}?id=${encodeURIComponent(id)}`;

  const viewHref = (id: string) =>
    proformaDetailHref(id, AllTab.performaInvoices.link);

  const handleDelete = (row: ProformaListItem) => {
    setProformaToDelete(row);
    deleteRef.current?.open();
  };

  const handleConfirmDelete = () => {
    if (!proformaToDelete) return;
    deleteProforma(undefined, SendApi.proforma(proformaToDelete.id));
  };

  const rowActions = (row: ProformaListItem): ActionMenuItem[] =>
    lockWriteActions(
      [
        {
          id: "view",
          label: "مشاهده پیش‌فاکتور",
          onAction: () => router.push(viewHref(row.id)),
        },
        {
          id: "edit",
          label: "ویرایش پیش‌فاکتور",
          onAction: () => router.push(editLink(row.id)),
        },
        {
          id: "send",
          label: "ارسال برای مشتری",
          onAction: () => handleSend(row),
        },
        {
          id: "delete",
          label: "حذف پیش‌فاکتور",
          tone: "danger",
          icon: IconTrashBin,
          onAction: () => handleDelete(row),
        },
      ],
      !canWriteCrm,
      ["view"],
      "crm",
    );

  const columns: Column<ProformaListItem>[] = [
    {
      field: "codeLabel",
      title: "کد پیش‌فاکتور",
      render: ({ rowData }) => <BrandText>{rowData.codeLabel}</BrandText>,
    },
    {
      field: "customer",
      title: "مشتری",
      hasFullSize: true,
      render: ({ rowData }) => <CustomerCell row={rowData} />,
    },
    // {
    //   field: "title",
    //   title: "عنوان",
    //   // hasFullSize: true,
    //   // render: ({ rowData }) => (
    //   //   <span className="truncate" title={rowData.title}>
    //   //     {rowData?.title}
    //   //   </span>
    //   // ),
    // },
    {
      field: "finalToman",
      title: "مبلغ نهایی",
      render: ({ rowData }) => toman(rowData.finalToman),
    },
    {
      field: "status",
      title: "وضعیت",
      render: ({ rowData }) => (
        <ProformaStatusBadge
          status={rowData.status}
          label={rowData.statusLabel}
        />
      ),
    },
    {
      field: "validUntil",
      title: "اعتبار پیش‌فاکتور",
      hasDateFormatter: true,
    },
    {
      field: "createdAt",
      title: "تاریخ ایجاد",
      hasDateFormatter: true,
    },
    {
      field: "ac",
      title: "عملیات",
      render: ({ rowData }) => (
        <TableMenuAction
          ariaLabel="performa-invoice-action"
          items={rowActions(rowData)}
        />
      ),
      width: 100,
    },
  ];

  const mobile: MobileCardConfig<ProformaListItem> = {
    badge: (row) => (
      <ProformaStatusBadge
        status={row.status}
        label={row.statusLabel}
        variant="outlined"
        size="md"
        className="w-full justify-center"
      />
    ),
    title: {
      field: "customer",
      render: ({ rowData }) => rowData.customer?.fullName ?? "---",
    },
    subtitle: {
      label: "شماره تماس",
      field: "customer",
      render: ({ rowData }) => (
        <PhoneLink phone={rowData.customer?.primaryPhone} />
      ),
    },
    summary: [
      {
        label: "کد پیش‌فاکتور",
        field: "codeLabel",
        render: ({ rowData }) => <BrandText>{rowData.codeLabel}</BrandText>,
      },
      // { label: "عنوان", field: "title" },
      { type: "divider" },
      {
        label: "مبلغ نهایی",
        field: "finalToman",
        render: ({ rowData }) => toman(rowData.finalToman),
      },
      {
        label: "اعتبار پیش‌فاکتور",
        field: "validUntil",
        hasDateFormatter: true,
      },
      { label: "تاریخ ایجاد", field: "createdAt", hasDateFormatter: true },
    ],
    footer: ({ rowData }) => (
      <div className="gap-4x flex flex-col">
        {rowActions(rowData).map((action) => (
          <Button
            key={action.id}
            variant="outlined"
            color={action.tone === "danger" ? "error" : "ghost"}
            onPress={() => action.onAction?.()}
            isDisabled={action.isDisabled}
            planLocked={action.planLocked}
            planFeature={action.planFeature}
          >
            {action.label}
          </Button>
        ))}
      </div>
    ),
  };

  return (
    <div className="px-16x">
      <TableResponsive
        columns={columns}
        rowKey="id"
        mobile={mobile}
        onRowClick={(row) => router.push(viewHref(row.id))}
      />
      <ConfirmationModal
        ref={deleteRef}
        title={`شما در حال حذف پیش‌فاکتور ( ${proformaToDelete?.codeLabel ?? ""} ) هستید.`}
        description="در صورت تایید، این پیش‌فاکتور به طور کامل حذف شده و قابل بازگشت نیست. از انجام این عملیات اطمینان حاصل فرمایید."
        confirmButtonText="تایید حذف"
        isSubmiting={isDeleting}
        handleSubmit={handleConfirmDelete}
      />
    </div>
  );
};

export default PerformaInvoicesTable;
