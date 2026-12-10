"use client";
import { useRouter } from "next/navigation";
import Badge from "st/components/Badge";
import Button from "st/components/Button";
import { Column, MobileCardConfig, TableResponsive } from "st/components/Table";
import { formatNumber } from "st/utils/parser";
import { toJalali } from "st/utils/utils";
import { BrandText } from "../performaInvoices/list/PerformaInvoicesTable";
import {
  loanStatusBadgeColor,
  loanStatusLabel,
  type LoanStatus,
} from "./loanStatus";
import {
  buildResumeLoanHref,
  isResumableLoanStatus,
} from "./new/resumeLoan";
import { IconEye } from "icons";

type LoanDetailRow = {
  id: string;
  customerId?: string | null;
  customerName: string;
  planTitle: string;
  status: LoanStatus | string;
  statusLabel: string;
  step?: string | null;
  stepLabel?: string | null;
  requestedAmountToman: number;
  createdAt: string;
  description: string;
  unreadMessagesCount: number;
  chatUrl: string | null;
};

const LoansTable = () => {
  const router = useRouter();
  const openLoan = (row: LoanDetailRow) => {
    if (isResumableLoanStatus(row.status)) {
      router.push(
        buildResumeLoanHref({
          id: row.id,
          customerId: row.customerId,
          step: row.step,
        }),
      );
      return;
    }
    router.push(`/dashboard/loans/${row.id}`);
  };
  const openLoanChat = (chatUrl?: string | null) => {
    if (!chatUrl) return;
    try {
      sessionStorage.setItem(
        "chat-like-token",
        chatUrl.trim().replace(/\/+$/, "").slice(-5),
      );
    } catch {
      // ignore storage failures
    }
    window.location.href = chatUrl;
  };

  const columns: Column<LoanDetailRow>[] = [
    {
      field: "planTitle",
      title: "طرح تسهیلات",
      hasFullSize: true,
    },
    {
      field: "customerName",
      title: "نام مشتری",
      hasFullSize: true,
    },
    {
      field: "requestedAmountToman",
      title: "مبلغ کل",
      hasSeparator: true,
      render: ({ rowData }) => (
        <span className="body-base">
          {formatNumber(rowData.requestedAmountToman)} تومان
        </span>
      ),
    },
    {
      field: "createdAt",
      title: "تاریخ ثبت درخواست",
      hasDateFormatter: true,
      minWidth: 120,
      maxWidth: 160,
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
      render: ({ rowData }) => (
        <div className="iems-center gap-8x px-8x flex flex-row">
          <Button
            icon={<IconEye />}
            iconOnly
            onPress={() => openLoan(rowData)}
          />
          <Button color="ghost" onPress={() => openLoanChat(rowData.chatUrl)}>
            گفتگو‌ها
          </Button>
        </div>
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
      render: ({ rowData }) => rowData.requestedAmountToman ?? "---",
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
          <div className="gap-8x flex w-full flex-col">
            <Button
              color="ghost"
              className="w-full"
              icon={<IconEye />}
              onPress={() => openLoan(rowData)}
            >
              {isResumableLoanStatus(rowData.status)
                ? "ادامه ثبت"
                : "مشاهده نتیجه"}
            </Button>
            <Button
              color="ghost"
              className="w-full"
              onPress={() => openLoanChat(rowData.chatUrl)}
            >
              گفتگو‌ها
            </Button>
          </div>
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
        title="درخواست‌های وام"
        mobileBreakpoints={["xs", "sm"]}
        mobile={mobileCard}
        mobileActions={[
          {
            label: "مشاهده / ادامه",
            icon: <IconEye />,
            onPress: (rowData) => openLoan(rowData),
          },
        ]}
      />
    </>
  );
};

export default LoansTable;
