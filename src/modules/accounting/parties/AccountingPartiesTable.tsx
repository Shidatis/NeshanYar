"use client";

import PhoneLink from "@/components/PhoneLink";
import TableMenuAction from "@/components/TableMenuAction";
import type { ActionMenuItem } from "st/components/ActionMenu";
import Badge from "st/components/Badge";
import Button from "st/components/Button";
import {
  TableResponsive,
  type Column,
  type MobileCardConfig,
} from "st/components/Table";
import { toJalali } from "st/utils/utils";
import {
  PARTY_ROLE_META,
  PARTY_STATUS_META,
  type AccountingParty,
  type PartyRole,
  type PartyStatus,
} from "./parties.types";

const formatDate = (value?: string | null) => (value ? toJalali(value) : "—");

const RoleBadge = ({
  role,
  fullWidth,
}: {
  role: PartyRole;
  fullWidth?: boolean;
}) => {
  const meta = PARTY_ROLE_META[role];
  return (
    <Badge
      variant="outlined"
      size="sm"
      color={meta.color}
      className={fullWidth ? "w-full justify-center" : undefined}
    >
      {meta.label}
    </Badge>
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
};

export default function AccountingPartiesTable({ onEdit, onSettle }: Props) {
  const rowActions = (row: AccountingParty): ActionMenuItem[] => [
    {
      id: "edit",
      label: "ویرایش کاربر",
      onAction: () => onEdit(row),
    },
    {
      id: "settle",
      label: "تسویه حساب",
      onAction: () => onSettle(row),
    },
  ];

  const columns: Column<AccountingParty>[] = [
    {
      field: "fullName",
      title: "نام کاربر",
      hasFullSize: true,
      render: ({ rowData }) => (
        <span className="text-font-brand truncate" title={rowData.fullName}>
          {rowData.fullName || "—"}
        </span>
      ),
    },
    {
      field: "phone",
      title: "شماره تماس",
      render: ({ rowData }) => <PhoneLink phone={rowData.phone} />,
    },
    {
      field: "role",
      title: "نقش",
      render: ({ rowData }) => <RoleBadge role={rowData.role} />,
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
      field: "status",
      title: "وضعیت",
      render: ({ rowData }) => <StatusBadge status={rowData.status} />,
    },
    {
      field: "lastChangedBy",
      title: "آخرین تغییر توسط",
      responsive: { hideBelow: "xl" },
      render: ({ rowData }) => rowData.lastChangedBy || "—",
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
    badge: (row) => <RoleBadge role={row.role} fullWidth />,
    title: {
      field: "fullName",
      render: ({ rowData }) => (
        <span className="text-font-brand">{rowData.fullName || "—"}</span>
      ),
    },
    subtitle: {
      label: "شماره موبایل",
      field: "phone",
      render: ({ rowData }) => <PhoneLink phone={rowData.phone} />,
    },
    summary: [
      {
        label: "تاریخ عضویت",
        field: "createdAt",
        cols: 2,
        hasDateFormatter: true,
      },
    ],
    expanded: [
      {
        label: "وضعیت",
        field: "status",
        render: ({ rowData }) => <StatusBadge status={rowData.status} />,
      },
      {
        label: "تاریخ ویرایش",
        field: "updatedAt",
        render: ({ rowData }) => formatDate(rowData.updatedAt),
      },
      {
        label: "آخرین تغییر توسط",
        field: "lastChangedBy",
        render: ({ rowData }) => rowData.lastChangedBy || "—",
      },
    ],
    footer: ({ rowData }) => (
      <div className="gap-4x flex flex-col">
        {rowActions(rowData).map((action) => (
          <Button
            key={action.id}
            variant="outlined"
            color="ghost"
            className="w-full"
            onPress={action.onAction}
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
        className="min-h-0 min-w-0 flex-1"
        emptyState={{
          title: "هنوز شخصی ثبت نشده است",
          subtitle: "مشتریان، تامین‌کنندگان و پرسنل اینجا نمایش داده می‌شوند.",
          description:
            "با افزودن اولین شخص می‌توانید سوابق مالی و حساب‌های مرتبط را یک‌جا مدیریت کنید.",
        }}
      />
    </>
  );
}
