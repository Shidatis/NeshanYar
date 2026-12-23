"use client";

import TableMenuAction from "@/components/TableMenuAction";
import Badge from "st/components/Badge";
import Button from "st/components/Button";
import { Column, MobileCardConfig, TableResponsive } from "st/components/Table";
import {
  getAdminDocumentStatusColor,
  getAdminDocumentStatusLabel,
  type AdminUserDocumentListItem,
} from "./documents.types";

type Props = {
  onSelect: (row: AdminUserDocumentListItem) => void;
};

const AdminDocumentsTable = ({ onSelect }: Props) => {
  const rowActions = (row: AdminUserDocumentListItem) => [
    {
      id: "details",
      label: "جزئیات مدرک",
      onAction: () => onSelect(row),
    },
  ];

  const mobileCard: MobileCardConfig<AdminUserDocumentListItem> = {
    badge: (row) => (
      <Badge
        color={getAdminDocumentStatusColor(row.status)}
        variant="outlined"
        className="w-full"
      >
        {getAdminDocumentStatusLabel(row.status)}
      </Badge>
    ),
    title: { field: "fullName" },
    subtitle: {
      field: "workspaceName",
      label: "میزکار",
    },
    summary: [
      {
        field: "planTitle",
        label: "طرح اشتراک",
      },
      {
        field: "submittedAt",
        label: "تاریخ ارسال",
        hasDateFormatter: true,
      },
    ],
    footer: ({ rowData }) => (
      <Button
        color="ghost"
        variant="outlined"
        className="w-full"
        onPress={() => onSelect(rowData)}
      >
        {rowData.status === "pending" ? "بررسی مدرک" : "جزئیات بیشتر"}
      </Button>
    ),
  };

  const columns: Column<AdminUserDocumentListItem>[] = [
    {
      field: "fullName",
      title: "کاربر / میزکار",
      render: ({ rowData }) => (
        <div className="gap-4x flex flex-col">
          <span className="text-font-brand body-base">{rowData.fullName}</span>
          <span className="caption-md text-font-neutral">
            {rowData.workspaceName}
          </span>
        </div>
      ),
    },
    {
      field: "planTitle",
      title: "طرح اشتراک",
      render: ({ value }) => (
        <span className="text-font-brand body-base">{value || "—"}</span>
      ),
    },
    {
      field: "submittedAt",
      title: "تاریخ ارسال",
      hasDateFormatter: true,
    },
    {
      field: "status",
      title: "وضعیت",
      render: ({ rowData }) => (
        <Badge
          color={getAdminDocumentStatusColor(rowData.status)}
          variant="outlined"
        >
          {getAdminDocumentStatusLabel(rowData.status)}
        </Badge>
      ),
    },
    {
      field: "ac",
      title: "عملیات",
      render: ({ rowData }) => (
        <TableMenuAction
          items={rowActions(rowData)}
          ariaLabel={`عملیات مدرک ${rowData.fullName}`}
        />
      ),
    },
  ];

  return (
    <TableResponsive
      columns={columns}
      mobile={mobileCard}
      rowKey="userId"
      onRowClick={onSelect}
      emptyState={{ title: "مدرکی یافت نشد" }}
    />
  );
};

export default AdminDocumentsTable;
