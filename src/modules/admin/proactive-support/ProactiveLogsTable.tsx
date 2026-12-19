"use client";

import Badge from "st/components/Badge";
import { Column, MobileCardConfig, TableResponsive } from "st/components/Table";
import {
  getProactiveLogStatusMeta,
  type ProactiveLogItem,
} from "./proactiveSupport.types";

const StatusBadge = ({
  row,
  fullWidth = false,
}: {
  row: ProactiveLogItem;
  fullWidth?: boolean;
}) => {
  const meta = getProactiveLogStatusMeta(row.status);
  return (
    <Badge
      color={meta.color}
      variant={fullWidth ? "outlined" : "filled"}
      className={fullWidth ? "w-full" : undefined}
    >
      {row.statusLabel || "—"}
    </Badge>
  );
};

const brandValue = (value: unknown) => (
  <span className="text-font-brand">{value ? String(value) : "—"}</span>
);

const ProactiveLogsTable = () => {
  const mobileCard: MobileCardConfig<ProactiveLogItem> = {
    badge: (row) => <StatusBadge row={row} fullWidth />,
    title: {
      field: "userName",
      render: ({ value }) => (
        <span className="text-font-brand">{value || "—"}</span>
      ),
    },
    subtitle: {
      field: "workspaceName",
      label: "میزکار",
    },
    summary: [
      {
        field: "createdAt",
        label: "زمان",
        hasDateFormatter: true,
        hasTime: true,
      },
      {
        field: "sectionTitle",
        label: "بخش",
        render: ({ value }) => brandValue(value),
      },
      {
        field: "page",
        label: "صفحه",
        render: ({ value }) => brandValue(value),
      },
      {
        field: "activity",
        label: "فعالیت",
        render: ({ value }) => brandValue(value),
      },
    ],
  };

  const columns: Column<ProactiveLogItem>[] = [
    {
      field: "createdAt",
      title: "زمان",
      hasDateFormatter: true,
      hasTime: true,
    },
    {
      field: "userName",
      title: "کاربر / میزکار",
      render: ({ rowData }) => (
        <div className="gap-2x flex min-w-0 flex-col">
          <span className="body-base text-font-brand truncate">
            {rowData.userName || "—"}
          </span>
          <span className="caption-md text-font-neutral truncate">
            {rowData.workspaceName || "—"}
          </span>
        </div>
      ),
    },
    {
      field: "sectionTitle",
      title: "بخش",
    },
    {
      field: "page",
      title: "صفحه",
    },
    {
      field: "activity",
      title: "فعالیت",
    },
    {
      field: "status",
      title: "وضعیت",
      render: ({ rowData }) => <StatusBadge row={rowData} />,
    },
  ];

  return <TableResponsive columns={columns} mobile={mobileCard} />;
};

export default ProactiveLogsTable;
