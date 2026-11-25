"use client";

import TableMenuAction from "@/components/TableMenuAction";
import {
  getRoleLabel,
  normalizeMember,
  type WorkspaceMember,
} from "@/modules/dashboard/workspace/workspace.types";
import { IconTrashBin } from "icons";
import Button from "st/components/Button";
import { useListContainer } from "st/components/ListContainer";
import {
  TableResponsive,
  type Column,
  type MobileCardConfig,
} from "st/components/Table";
import { p2e } from "st/utils/parser";

const dateFormat = new Intl.DateTimeFormat("fa-IR", {
  numberingSystem: "latn",
});
const name = (member: WorkspaceMember) => normalizeMember(member).name || "—";
const phone = (member: WorkspaceMember) =>
  p2e(normalizeMember(member).phone) || "—";
const role = (member: WorkspaceMember) =>
  member.role === "accountant" ? "حسابدار" : getRoleLabel(member.role);
const date = (member: WorkspaceMember) => {
  const timestamp = Date.parse(member.joinedAt ?? member.createdAt ?? "");
  return Number.isFinite(timestamp) ? dateFormat.format(timestamp) : "—";
};

const rowActions = () => [
  { id: "edit", label: "ویرایش کاربر" },
  {
    id: "remove",
    label: "حذف کاربر",
    tone: "danger" as const,
    icon: IconTrashBin,
  },
];

const columns: Column<WorkspaceMember>[] = [
  {
    field: "fullName",
    title: "نام و نام خانوادگی",
    render: ({ rowData }) => name(rowData),
  },
  {
    field: "phone",
    title: "شماره تماس",
    render: ({ rowData }) => phone(rowData),
  },
  { field: "role", title: "نقش", render: ({ rowData }) => role(rowData) },
  {
    field: "joinedAt",
    title: "تاریخ عضویت",
    render: ({ rowData }) => date(rowData),
  },
  {
    field: "ac",
    title: "عملیات",
    width: 120,
    render: () => (
      <TableMenuAction items={rowActions()} ariaLabel="عملیات کاربران" />
    ),
  },
];

const mobile: MobileCardConfig<WorkspaceMember> = {
  title: { render: ({ rowData }) => name(rowData) },
  subtitle: { label: "شماره تماس", render: ({ rowData }) => phone(rowData) },
  badge: role,
  summary: [{ label: "تاریخ عضویت", render: ({ rowData }) => date(rowData) }],
  footer: () => (
    <div className="gap-4x flex flex-col">
      {rowActions().map((action) => (
        <Button
          key={action.id}
          variant="outlined"
          color={action.tone === "danger" ? "error" : "ghost"}
          className="w-full"
        >
          {action.label}
        </Button>
      ))}
    </div>
  ),
};

export default function AccountingUserTable() {
  const { data } = useListContainer();
  const payload = data?.data ?? data;
  const prefix = data?.data != null ? "data." : "";
  const datakey = Array.isArray(payload)
    ? prefix.slice(0, -1)
    : `${prefix}${Array.isArray(payload?.members) ? "members" : "items"}`;

  return (
    <TableResponsive
      columns={columns}
      mobile={mobile}
      datakey={datakey}
      totalItemsKey={`${prefix}total`}
    />
  );
}
