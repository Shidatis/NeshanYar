"use client";

import Badge from "st/components/Badge";
import Button from "st/components/Button";
import { Column, MobileCardConfig, TableResponsive } from "st/components/Table";
import { GetApi, SendApi } from "st/constants/api";
import { useApiMutation } from "st/hooks/useApi";
import {
  getProactiveUrgencyMeta,
  type ProactiveErrorItem,
} from "./proactiveSupport.types";

type Props = {
  userId: string;
  workspaceId: string;
};

const ProactiveUserReviewErrorsTable = ({ userId, workspaceId }: Props) => {
  const { mutate: dismissError, isPending } = useApiMutation<unknown, undefined>(
    {
      url: "",
      method: "POST",
      successMessage: "خطا برطرف شد",
      invalidateQueries: [
        GetApi.adminProactiveSupportUserErrors.key(userId, workspaceId),
        GetApi.adminProactiveSupportErrors.key,
        GetApi.adminProactiveSupportUsers.key,
        GetApi.adminProactiveSupportDashboard.key,
      ],
    },
  );

  const dismiss = (id: string) => {
    dismissError(undefined, SendApi.adminProactiveSupportErrorDismiss(id));
  };

  const mobileCard: MobileCardConfig<ProactiveErrorItem> = {
    badge: (row) => {
      const urgency = getProactiveUrgencyMeta(row.urgent);
      return (
        <Badge color={urgency.color} variant="outlined" className="w-full">
          {urgency.label}
        </Badge>
      );
    },
    title: {
      field: "title",
      render: ({ value }) => (
        <span className="text-font-brand">{value || "—"}</span>
      ),
    },
    subtitle: {
      field: "code",
      render: ({ value }) => (
        <span dir="ltr" className="tabular-nums">
          {value || "—"}
        </span>
      ),
    },
    summary: [
      {
        field: "lastMessage",
        label: "آخرین پیام",
        render: ({ value }) => (value ? String(value) : "—"),
        cols: 2,
      },
      {
        field: "occurrenceCount",
        label: "تعداد رخداد",
        render: ({ value }) => `${String(value ?? 0)} رخداد`,
      },
      {
        field: "lastOccurredAt",
        label: "آخرین رخداد",
        hasDateFormatter: true,
        hasTime: true,
      },
    ],
    footer: ({ rowData }) => (
      <Button
        color="success"
        variant="outlined"
        isPending={isPending}
        onPress={() => dismiss(rowData.id)}
      >
        برطرف شد
      </Button>
    ),
  };

  const columns: Column<ProactiveErrorItem>[] = [
    {
      field: "title",
      title: "عنوان خطا",
      render: ({ rowData }) => (
        <div className="gap-2x flex min-w-0 flex-col">
          <span className="body-base text-font-default truncate">
            {rowData.title || "—"}
          </span>
          <span
            dir="ltr"
            className="caption-md text-font-neutral truncate tabular-nums text-right"
          >
            {rowData.code || "—"}
          </span>
        </div>
      ),
    },
    {
      field: "lastMessage",
      title: "آخرین پیام",
      hasTruncate: true,
    },
    {
      field: "occurrenceCount",
      title: "تعداد رخداد",
      render: ({ value }) => `${String(value ?? 0)} رخداد`,
    },
    {
      field: "lastOccurredAt",
      title: "آخرین رخداد",
      hasDateFormatter: true,
      hasTime: true,
    },
    {
      field: "urgent",
      title: "اولویت رسیدگی",
      render: ({ rowData }) => {
        const urgency = getProactiveUrgencyMeta(rowData.urgent);
        return (
          <Badge color={urgency.color} variant="outlined">
            {urgency.label}
          </Badge>
        );
      },
    },
    {
      field: "ac",
      title: "عملیات",
      render: ({ rowData }) => (
        <Button
          color="success"
          variant="outlined"
          isPending={isPending}
          onPress={() => dismiss(rowData.id)}
        >
          برطرف شد
        </Button>
      ),
    },
  ];

  return <TableResponsive columns={columns} mobile={mobileCard} rowKey="id" />;
};

export default ProactiveUserReviewErrorsTable;
