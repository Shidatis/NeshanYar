"use client";

import TableMenuAction from "@/components/TableMenuAction";
import { IconTrashBin } from "icons";
import { useRef, useState } from "react";
import type { ActionMenuItem } from "st/components/ActionMenu";
import Button from "st/components/Button";
import { ConfirmationModal, ConfirmationModalRef } from "st/components/Modal";
import {
  TableResponsive,
  type Column,
  type MobileCardConfig,
} from "st/components/Table";
import { GetApi, SendApi } from "st/constants/api";
import { useApiMutation } from "st/hooks/useApi";
import { formatNumber } from "st/utils/parser";
import { toJalali } from "st/utils/utils";
import {
  FUND_ACCOUNT_TYPE_META,
  getFundAccountType,
  type AccountingFundAccount,
} from "./fund.types";
import { useAccountingWrite } from "@/modules/dashboard/subscription/useAccountingWrite";
import { lockWriteActions } from "@/modules/dashboard/subscription/lockWriteActions";

const formatBalance = (value?: number | null) =>
  value == null ? "—" : formatNumber(value, "en");

const formatDate = (value?: string | null) => (value ? toJalali(value) : "—");

type Props = {
  onEdit: (account: AccountingFundAccount) => void;
  onViewTurnover: (account: AccountingFundAccount) => void;
};

export default function AccountingFundAccountsTable({
  onEdit,
  onViewTurnover,
}: Props) {
  const canWrite = useAccountingWrite();
  const deleteRef = useRef<ConfirmationModalRef>(null);
  const [accountToDelete, setAccountToDelete] =
    useState<AccountingFundAccount | null>(null);

  const { mutate: deleteAccount, isPending: isDeleting } = useApiMutation({
    url: SendApi.deleteAccountingFundAccount(""),
    method: "DELETE",
    invalidateQueries: [
      GetApi.accountingFundAccounts.key,
      GetApi.accountingFundSummary.key,
    ],
    onSuccess: () => {
      setAccountToDelete(null);
      deleteRef.current?.close();
    },
    successMessage: "حذف با موفقیت انجام گرفت",
  });

  const handleDelete = (row: AccountingFundAccount) => {
    setAccountToDelete(row);
    deleteRef.current?.open();
  };

  const handleConfirmDelete = () => {
    if (!accountToDelete) return;
    deleteAccount(
      undefined,
      SendApi.deleteAccountingFundAccount(accountToDelete.id),
    );
  };

  const rowActions = (row: AccountingFundAccount): ActionMenuItem[] =>
    lockWriteActions([
    {
      id: "edit",
      label: "ویرایش",
      onAction: () => onEdit(row),
    },
    {
      id: "turnover",
      label: "مشاهده گردش حساب",
      onAction: () => onViewTurnover(row),
    },
    {
      id: "delete",
      label: "حذف",
      tone: "danger",
      icon: IconTrashBin,
      onAction: () => handleDelete(row),
    },
  ], !canWrite, ["turnover"], "accounting");

  const columns: Column<AccountingFundAccount>[] = [
    {
      field: "name",
      title: "نام حساب",
      hasFullSize: true,
      render: ({ rowData }) => (
        <span className="text-font-brand truncate" title={rowData.name}>
          {rowData.name || "—"}
        </span>
      ),
    },
    {
      field: "type",
      title: "نوع حساب",
      render: ({ rowData }) => {
        const type = getFundAccountType(rowData.type);
        return type ? FUND_ACCOUNT_TYPE_META[type].label : "—";
      },
    },
    {
      field: "balance",
      title: "مانده ثبت‌شده (ریال)",
      render: ({ rowData }) => formatBalance(rowData.balance),
    },
    {
      field: "createdAt",
      title: "تاریخ ثبت",
      hasDateFormatter: true,
      maxWidth: 140,
    },
    {
      field: "updatedAt",
      title: "تاریخ ویرایش",
      maxWidth: 140,
      render: ({ rowData }) => formatDate(rowData.updatedAt),
    },
    {
      field: "updatedByName",
      title: "عامل آخرین تغییر",
      responsive: { hideBelow: "lg" },
      render: ({ rowData }) => rowData.updatedByName?.trim() || "—",
    },
    {
      field: "ac",
      title: "عملیات",
      width: 120,
      hasFullSize: true,
      render: ({ rowData }) => (
        <TableMenuAction
          items={rowActions(rowData)}
          ariaLabel="عملیات حساب"
        />
      ),
    },
  ];

  const mobile: MobileCardConfig<AccountingFundAccount> = {
    title: {
      field: "name",
      render: ({ rowData }) => (
        <span className="text-font-brand">{rowData.name || "—"}</span>
      ),
    },
    subtitle: {
      field: "type",
      render: ({ rowData }) => {
        const type = getFundAccountType(rowData.type);
        return type
          ? `نوع حساب: ${FUND_ACCOUNT_TYPE_META[type].label}`
          : "نوع حساب: —";
      },
    },
    summary: [
      {
        label: "مانده ثبت‌شده (ریال)",
        field: "balance",
        render: ({ rowData }) => formatBalance(rowData.balance),
      },
      {
        label: "تاریخ ثبت",
        field: "createdAt",
        hasDateFormatter: true,
      },
      {
        label: "تاریخ ویرایش",
        field: "updatedAt",
        render: ({ rowData }) => formatDate(rowData.updatedAt),
      },
      {
        label: "عامل آخرین تغییر",
        field: "updatedByName",
        render: ({ rowData }) => rowData.updatedByName?.trim() || "—",
      },
    ],
    footer: ({ rowData }) => (
      <div className="gap-4x flex flex-col">
        {rowActions(rowData).map((action) => (
          <Button
            key={action.id}
            variant={action.tone === "danger" ? "default" : "outlined"}
            color={action.tone === "danger" ? "error" : "ghost"}
            className="w-full"
            onPress={action.onAction}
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
    <>
      <TableResponsive
        columns={columns}
        mobile={mobile}
        onRowClick={onEdit}
        className="min-h-0 min-w-0 flex-1"
        emptyState={{
          title: "هنوز حسابی ثبت نشده است",
          subtitle: "حساب‌های بانکی، صندوق‌ها و تنخواه‌ها اینجا نمایش داده می‌شوند.",
          description:
            "با افزودن اولین حساب می‌توانید مانده‌ها و گردش مالی را مدیریت کنید.",
        }}
      />
      <ConfirmationModal
        ref={deleteRef}
        title={`شما در حال حذف «${accountToDelete?.name ?? ""}» هستید.`}
        description="در صورت تایید، این حساب حذف می‌شود و قابل بازگشت نیست."
        confirmButtonText="تایید حذف"
        isSubmiting={isDeleting}
        handleSubmit={handleConfirmDelete}
      />
    </>
  );
}
