"use client";

import PhoneLink from "@/components/PhoneLink";
import TableMenuAction from "@/components/TableMenuAction";
import { IconTrashBin } from "icons";
import { useRef, useState } from "react";
import type { ActionMenuItem } from "st/components/ActionMenu";
import Badge, { type IBadgeColor } from "st/components/Badge";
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
import { cn, toJalali } from "st/utils/utils";
import { useAccountingWrite } from "@/modules/dashboard/subscription/useAccountingWrite";
import { lockWriteActions } from "@/modules/dashboard/subscription/lockWriteActions";
import {
  getPartyRoles,
  getPartyStatus,
  PARTY_ROLE_META,
  PARTY_STATUS_META,
  type AccountingParty,
  type PartyRole,
  type PartyStatus,
} from "./parties.types";

const formatDate = (value?: string | null) => (value ? toJalali(value) : "—");

const toBalanceNumber = (value?: string | null) => {
  if (value == null || value === "") return null;
  const n = Number(String(value).replace(/,/g, "").trim());
  return Number.isFinite(n) ? n : null;
};

const BalanceCell = ({ value }: { value?: string | null }) => {
  const amount = toBalanceNumber(value);
  if (amount == null) return <span>—</span>;

  return (
    <Badge
      variant="filled"
      size="sm"
      color={amount < 0 ? "error" : "success"}
    >
      {formatNumber(amount, "en")}
    </Badge>
  );
};

const ROLE_TEXT_COLOR: Record<IBadgeColor, string> = {
  primary: "text-font-brand",
  secondary: "text-font-secondary",
  accent: "text-font-accent",
  neutral: "text-font-neutral",
  info: "text-font-info",
  success: "text-font-success",
  warning: "text-font-warning",
  error: "text-font-error",
};

const RoleLabels = ({ roles }: { roles: PartyRole[] }) => {
  if (roles.length === 0) return <span>—</span>;

  return (
    <div className="gap-4x flex flex-wrap">
      {roles.map((role) => {
        const meta = PARTY_ROLE_META[role];
        return (
          <span
            key={role}
            className={cn("body-base", ROLE_TEXT_COLOR[meta.color])}
          >
            {meta.label}
          </span>
        );
      })}
    </div>
  );
};

const RoleBadges = ({ roles }: { roles: PartyRole[] }) => {
  if (roles.length === 0) return <span>—</span>;

  return (
    <div className="gap-4x flex flex-nowrap items-center overflow-x-auto">
      {roles.map((role) => {
        const meta = PARTY_ROLE_META[role];
        return (
          <Badge
            key={role}
            variant="outlined"
            size="sm"
            color={meta.color}
            className="shrink-0"
          >
            {meta.label}
          </Badge>
        );
      })}
    </div>
  );
};

const StatusBadge = ({ status }: { status: PartyStatus }) => {
  const meta = PARTY_STATUS_META[status];
  return (
    <Badge variant="filled" size="sm" color={meta.color}>
      {meta.label}
    </Badge>
  );
};

type Props = {
  onEdit: (party: AccountingParty) => void;
  onSettle: (party: AccountingParty) => void;
  onOpeningBalance: (party: AccountingParty) => void;
};

export default function AccountingPartiesTable({
  onEdit,
  onSettle,
  onOpeningBalance,
}: Props) {
  const canWrite = useAccountingWrite();
  const deleteRef = useRef<ConfirmationModalRef>(null);
  const [partyToDelete, setPartyToDelete] = useState<AccountingParty | null>(
    null,
  );

  const { mutate: deleteParty, isPending: isDeleting } = useApiMutation({
    url: SendApi.deleteAccountingParty(""),
    method: "DELETE",
    invalidateQueries: [
      GetApi.accountingParties.key,
      GetApi.accountingPartiesSummary.key,
    ],
    onSuccess: () => {
      setPartyToDelete(null);
      deleteRef.current?.close();
    },
    successMessage: "حذف با موفقیت انجام گرفت",
  });

  const handleDelete = (row: AccountingParty) => {
    setPartyToDelete(row);
    deleteRef.current?.open();
  };

  const handleConfirmDelete = () => {
    if (!partyToDelete) return;
    deleteParty(undefined, SendApi.deleteAccountingParty(partyToDelete.id));
  };

  const rowActions = (row: AccountingParty): ActionMenuItem[] =>
    lockWriteActions([
    {
      id: "edit",
      label: "ویرایش کاربر",
      onAction: () => onEdit(row),
    },
    {
      id: "settle",
      label: "گردش حساب",
      onAction: () => onSettle(row),
    },
    {
      id: "opening-balance",
      label: "بدهکاری - بستانکاری اولیه",
      onAction: () => onOpeningBalance(row),
    },
    {
      id: "delete",
      label: "حذف کاربر",
      tone: "danger",
      icon: IconTrashBin,
      onAction: () => handleDelete(row),
    },
  ], !canWrite, ["settle"], "accounting");

  const columns: Column<AccountingParty>[] = [
    {
      field: "name",
      title: "نام کاربر",
      hasFullSize: true,
      render: ({ rowData }) => (
        <span className="text-font-brand truncate" title={rowData.name}>
          {rowData.name || "—"}
        </span>
      ),
    },
    {
      field: "mobile",
      title: "شماره تماس",
      render: ({ rowData }) => <PhoneLink phone={rowData.mobile} />,
    },
    {
      field: "isCustomer",
      title: "نقش",
      render: ({ rowData }) => <RoleLabels roles={getPartyRoles(rowData)} />,
    },
    {
      field: "balance",
      title: "مانده",
      render: ({ rowData }) => <BalanceCell value={rowData.balance} />,
    },
    {
      field: "createdAt",
      title: "تاریخ ثبت",
      hasDateFormatter: true,
      maxWidth: 120,
    },
    {
      field: "updatedAt",
      title: "تاریخ ویرایش",
      maxWidth: 120,
      render: ({ rowData }) => formatDate(rowData.updatedAt),
    },
    {
      field: "isActive",
      title: "وضعیت",
      render: ({ rowData }) => (
        <StatusBadge status={getPartyStatus(rowData.isActive)} />
      ),
    },
    {
      field: "ac",
      title: "عملیات",
      width: 120,
      hasFullSize: true,
      render: ({ rowData }) => (
        <TableMenuAction items={rowActions(rowData)} ariaLabel="عملیات شخص" />
      ),
    },
  ];

  const mobile: MobileCardConfig<AccountingParty> = {
    badge: (row) => <RoleBadges roles={getPartyRoles(row)} />,
    title: {
      field: "name",
      render: ({ rowData }) => (
        <span className="text-font-brand">{rowData.name || "—"}</span>
      ),
    },
    subtitle: {
      label: "شماره موبایل",
      field: "mobile",
      render: ({ rowData }) => <PhoneLink phone={rowData.mobile} />,
    },
    summary: [
      {
        label: "تاریخ عضویت",
        field: "createdAt",
        hasDateFormatter: true,
      },
      {
        label: "مانده",
        field: "balance",
        render: ({ rowData }) => <BalanceCell value={rowData.balance} />,
      },
    ],
    expanded: [
      {
        label: "وضعیت",
        field: "isActive",
        render: ({ rowData }) => (
          <StatusBadge status={getPartyStatus(rowData.isActive)} />
        ),
      },
      {
        label: "تاریخ ویرایش",
        field: "updatedAt",
        render: ({ rowData }) => formatDate(rowData.updatedAt),
      },
    ],
    footer: ({ rowData }) => (
      <div className="gap-4x flex flex-col">
        {rowActions(rowData).map((action) => (
          <Button
            key={action.id}
            variant="outlined"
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
        onRowClick={onSettle}
        className="min-h-0 min-w-0 flex-1"
        emptyState={{
          title: "هنوز شخصی ثبت نشده است",
          subtitle: "مشتریان، تامین‌کنندگان و پرسنل اینجا نمایش داده می‌شوند.",
          description:
            "با افزودن اولین شخص می‌توانید سوابق مالی و حساب‌های مرتبط را یک‌جا مدیریت کنید.",
        }}
      />
      <ConfirmationModal
        ref={deleteRef}
        title={`شما در حال حذف «${partyToDelete?.name ?? ""}» هستید.`}
        description="در صورت تایید، این شخص حذف می‌شود و قابل بازگشت نیست."
        confirmButtonText="تایید حذف"
        isSubmiting={isDeleting}
        handleSubmit={handleConfirmDelete}
      />
    </>
  );
}
