"use client";

import {
  getRoleLabel,
  normalizeMember,
  type WorkspaceMember,
} from "@/modules/dashboard/workspace/workspace.types";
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
const role = (member: WorkspaceMember) => getRoleLabel(member.role);
const date = (member: WorkspaceMember) => {
  const timestamp = Date.parse(member.joinedAt ?? member.createdAt ?? "");
  return Number.isFinite(timestamp) ? dateFormat.format(timestamp) : "—";
};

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
];

const mobile: MobileCardConfig<WorkspaceMember> = {
  title: { render: ({ rowData }) => name(rowData) },
  subtitle: { label: "شماره تماس", render: ({ rowData }) => phone(rowData) },
  badge: role,
  summary: [{ label: "تاریخ عضویت", render: ({ rowData }) => date(rowData) }],
};

export default function AccountingUserTable() {
  return (
    <TableResponsive
      columns={columns}
      mobile={mobile}
      datakey="data"
      rowKey="userId"
    />
  );
}
