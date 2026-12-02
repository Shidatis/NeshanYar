"use client";
import PhoneLink from "@/components/PhoneLink";
import TableMenuAction from "@/components/TableMenuAction";
import { IconTrashBin } from "icons";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useRef, useState } from "react";
import Badge from "st/components/Badge";
import Button from "st/components/Button";
import { ConfirmationModal, ConfirmationModalRef } from "st/components/Modal";
import { Column, MobileCardConfig, TableResponsive } from "st/components/Table";
import { GetApi, SendApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";
import { useApiMutation } from "st/hooks/useApi";
import { toSearchParamsFull } from "st/lib/api";
import { formatNumber } from "st/utils/parser";
import { toJalali } from "st/utils/utils";
import { cn } from "tailwind-variants";
import { BrandText } from "../performaInvoices/list/PerformaInvoicesTable";

type LoanDetailRow = {
  id: string;
  customerName: string;
  creditTitle: string;
  status: string;
  amount: number;
  createdAt: string;
  description: string;
  unreadMessagesCount: number;
};

const LoansTable = () => {
  const router = useRouter();

  const columns: Column<LoanDetailRow>[] = [
    {
      field: "creditTitle",
      title: "طرح تسهیلات",
    },
    {
      field: "customerName",
      title: "نام مشتری",
    },
    {
      field: "amount",
      title: "مبلغ کل",
      hasSeparator: true,
      render: ({ rowData }) => (
        <span className="body-base">{formatNumber(rowData.amount)} تومان</span>
      ),
    },
    {
      field: "createdAt",
      title: "تاریخ ثبت درخواست",
      hasDateFormatter: true,
      //   maxWidth: 120,
    },
    {
      field: "status",
      title: "وضعیت",
      render: ({ rowData }) => (
        <Badge color={rowData.status === "active" ? "success" : "error"}>
          {rowData.status}
        </Badge>
      ),
    },
    {
      field: "description",
      title: "توضیحات",
      className: "text-font-neutral",
    },
    {
      field: "ac",
      title: "عملیات",
      hasFullSize: true,
      width: 175,
      render: ({ rowData }) => (
        <Button color="ghost">
          گفتگو‌ها
          {rowData.unreadMessagesCount > 0 && (
            <span className="text-font-accent">
              ({rowData.unreadMessagesCount} پیام جدید)
            </span>
          )}
        </Button>
      ),
    },
  ];

  const mobileCard: MobileCardConfig<LoanDetailRow> = {
    badge: (row) => (
      <Badge
        color={row.status === "active" ? "success" : "error"}
        className="w-full"
      >
        {row.status}
      </Badge>
    ),
    title: {
      field: "creditTitle",
      render: ({ rowData }) => (
        <BrandText>{rowData.creditTitle ?? ("---" as string)}</BrandText>
      ),
    },
    subtitle: {
      field: "amount",
      render: ({ rowData }) => rowData.customerName ?? "---",
      label: "طرح تسهیلات",
    },
    summary: [
      {
        field: "amount",
        label: "مبلغ کل",
        render: ({ rowData }) => (
          <BrandText>
            {formatNumber(rowData.amount).toString() ?? ("---" as string)}
          </BrandText>
        ),
      },
      {
        field: "createdAt",
        label: "تاریخ ثبت درخواست",
        render: ({ rowData }) => (
          <BrandText>{toJalali(rowData.createdAt)}</BrandText>
        ),
      },
      {
        type: "divider",
      },
      {
        field: "description",
        label: "توضیحات",
        render: ({ rowData }) => (
          <BrandText>{rowData.description ?? ("---" as string)}</BrandText>
        ),
      },
      {
        type: "divider",
      },
      {
        type: "custom",
        render: ({ rowData }) => (
          <Button color="ghost" className="w-full">
            گفتگو‌ها
            {rowData.unreadMessagesCount > 0 && (
              <span className="text-font-accent">
                ({rowData.unreadMessagesCount} پیام جدید)
              </span>
            )}
          </Button>
        ),
      },
    ],
  };

  return (
    <>
      <TableResponsive
        // onRowClick={handleViewProfile}
        columns={columns}
        className="min-h-0 min-w-0 flex-1"
        emptyState={{
          title: "مشتری اولت رو ثبت کن!",
          subtitle: "اطلاعات مشتریانت این بالا اضافه میشه و همیشه در دسترسه.",
          description:
            "با ثبت اولین مشتری، می‌تونی فاکتورها، تاریخچه سفارش‌ها و مشخصاتش رو یک‌جا مدیریت کنی.",
        }}
        mobileBreakpoints={["xs", "sm"]}
        mobile={mobileCard}
      />
    </>
  );
};

export default LoansTable;
