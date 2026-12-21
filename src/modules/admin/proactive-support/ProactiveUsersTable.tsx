"use client";

import { useRouter } from "next/navigation";
import Button from "st/components/Button";
import { Column, MobileCardConfig, TableResponsive } from "st/components/Table";
import { proactiveUserReviewHref } from "./proactiveUserReviewHref";
import type { ProactiveUserItem } from "./proactiveSupport.types";

const countLabel = (count: number | undefined, unit: string) =>
  `${String(count ?? 0)} ${unit}`;

const ProactiveUsersTable = () => {
  const router = useRouter();

  const openReview = (row: ProactiveUserItem) => {
    router.push(
      proactiveUserReviewHref(row.userId, "signals", {
        workspaceId: row.workspaceId,
        userName: row.userName,
        workspaceName: row.workspaceName,
      }),
    );
  };

  const mobileCard: MobileCardConfig<ProactiveUserItem> = {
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
        field: "signalCount",
        label: "سیگنال‌ها",
        render: ({ value }) => (
          <span className="text-font-brand">
            {countLabel(value as number, "سیگنال")}
          </span>
        ),
      },
      {
        field: "errorCount",
        label: "خطاها",
        render: ({ value }) => (
          <span className="text-font-brand">
            {countLabel(value as number, "خطا")}
          </span>
        ),
      },
    ],
    expanded: [
      {
        field: "lastActivityAt",
        label: "آخرین فعالیت",
        hasDateFormatter: true,
        hasTime: true,
        cols: 2,
      },
    ],
    footer: ({ rowData }) => (
      <Button
        color="ghost"
        variant="outlined"
        onPress={() => openReview(rowData)}
      >
        بررسی
      </Button>
    ),
  };

  const columns: Column<ProactiveUserItem>[] = [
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
      field: "lastActivityAt",
      title: "آخرین فعالیت",
      hasDateFormatter: true,
      hasTime: true,
    },
    {
      field: "signalCount",
      title: "سیگنال‌ها",
      render: ({ value }) => (
        <span className="text-font-brand">
          {countLabel(value as number, "سیگنال")}
        </span>
      ),
    },
    {
      field: "errorCount",
      title: "خطاها",
      render: ({ value }) => (
        <span className="text-font-brand">
          {countLabel(value as number, "خطا")}
        </span>
      ),
    },
    {
      field: "ac",
      title: "عملیات",
      render: ({ rowData }) => (
        <Button
          color="ghost"
          variant="outlined"
          onPress={() => openReview(rowData)}
        >
          بررسی
        </Button>
      ),
    },
  ];

  return (
    <TableResponsive
      columns={columns}
      mobile={mobileCard}
      rowKey={(row) => `${row.userId}:${row.workspaceId}`}
    />
  );
};

export default ProactiveUsersTable;
