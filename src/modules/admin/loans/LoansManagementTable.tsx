"use client";
import { BrandText } from "@/modules/dashboard/performaInvoices/list/PerformaInvoicesTable";
import {
  loanStatusBadgeColor,
  loanStatusLabel,
  type LoanStatus,
} from "@/modules/dashboard/loans/loanStatus";
import Badge from "st/components/Badge";
import Button from "st/components/Button";
import { Column, MobileCardConfig, TableResponsive } from "st/components/Table";
import { useRouter } from "next/navigation";
import { formatNumber } from "st/utils/parser";
import { toJalali } from "st/utils/utils";

type LoanDetailRow = {
  id: string;
  customerName: string;
  planTitle: string;
  status: LoanStatus | string;
  statusLabel: string;
  requestedAmountToman: number;
  createdAt: string;
  description: string;
  unreadMessagesCount: number;
};

const LoanManagementTable = () => {
  const router = useRouter();
  const columns: Column<LoanDetailRow>[] = [
    {
      field: "id",
      title: "شماره پرونده",
      hasTruncate: true,
    },
    {
      field: "customerName",
      title: "مشتری/تابلوساز",
    },
    {
      field: "planTitle",
      title: "طرح تسهیلات",
    },
    {
      field: "requestedAmountToman",
      title: "مبلغ (تومان)",
      hasSeparator: true,
      render: ({ rowData }) => (
        <span className="body-base">
          {formatNumber(rowData.requestedAmountToman)} تومان
        </span>
      ),
    },
    {
      field: "createdAt",
      title: "تاریخ",
      hasDateFormatter: true,
      //   maxWidth: 120,
    },
    {
      field: "status",
      title: "وضعیت",
      render: ({ rowData }) => (
        <Badge color={loanStatusBadgeColor(rowData.status)}>
          {loanStatusLabel(rowData.status)}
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
      minWidth: 100,
      maxWidth: 120,
      render: ({ rowData }) => (
        <Button
          color="ghost"
          variant="outlined"
          onPress={() => router.push(`/admin/loan-management/${rowData.id}`)}
        >
          بررسی پرونده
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
      <Badge color={loanStatusBadgeColor(row.status)} className="w-full">
        {loanStatusLabel(row.status)}
      </Badge>
    ),
    title: {
      field: "planTitle",
      render: ({ rowData }) => (
        <BrandText>{rowData.planTitle ?? ("---" as string)}</BrandText>
      ),
    },
    subtitle: {
      field: "requestedAmountToman",
      render: ({ rowData }) => rowData.customerName ?? "---",
      label: "طرح تسهیلات",
    },
    summary: [
      {
        field: "requestedAmountToman",
        label: "مبلغ کل",
        render: ({ rowData }) => (
          <BrandText>
            {formatNumber(rowData.requestedAmountToman).toString() ??
              ("---" as string)}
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
          <Button
            color="ghost"
            className="w-full"
            onPress={() => router.push(`/admin/loan-management/${rowData.id}`)}
          >
            بررسی پرونده{" "}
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
        className="px-16x min-h-0 min-w-0 flex-1"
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

export default LoanManagementTable;
