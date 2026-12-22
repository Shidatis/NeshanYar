"use client";

import Badge from "st/components/Badge";
import { Column, MobileCardConfig, TableResponsive } from "st/components/Table";
import {
  formatAsciiNumber,
  type AdminUserConsumptionItem,
} from "./userConsumption.types";

const METRICS: Array<{
  field: keyof AdminUserConsumptionItem;
  title: string;
  unit: string;
}> = [
  { field: "smsSent", title: "پیامک ارسالی", unit: "پیامک" },
  { field: "designRequests", title: "درخواست طراحی", unit: "طراحی" },
  { field: "designActivityMinutes", title: "زمان فعالیت طراحی", unit: "دقیقه" },
  { field: "documentsCount", title: "اسناد ثبت شده", unit: "سند" },
  { field: "priceCalculations", title: "محاسبه قیمت", unit: "مرتبه" },
  { field: "aiTokens", title: "توکن هوش مصنوعی", unit: "توکن" },
  { field: "loanRequests", title: "درخواست وام", unit: "درخواست" },
  { field: "paidLoansCount", title: "تعداد وام پرداخت شده", unit: "وام" },
  { field: "paidLoansAmount", title: "مبلغ وام پرداخت شده", unit: "تومان" },
];

const metricValue = (
  row: AdminUserConsumptionItem,
  field: keyof AdminUserConsumptionItem,
) => {
  const value = row[field];
  return typeof value === "number" ? formatAsciiNumber(value) : "—";
};

const DesktopMetric = ({
  value,
  unit,
}: {
  value: string;
  unit: string;
}) => (
  <div className="gap-4x flex flex-col">
    <span className="text-font-brand body-base">{value}</span>
    <span className="caption-md text-font-neutral">{unit}</span>
  </div>
);

const AdminUserConsumptionTable = () => {
  const mobileCard: MobileCardConfig<AdminUserConsumptionItem> = {
    badge: (row) => (
      <Badge color="primary" variant="outlined" className="w-full">
        {row.planTitle}
      </Badge>
    ),
    title: { field: "userName" },
    subtitle: {
      field: "workspaceName",
      label: "میزکار",
    },
    expanded: METRICS.map((metric, index) => ({
      field: metric.field,
      label: metric.title,
      cols: index === METRICS.length - 1 ? 2 : 1,
      render: ({ rowData }) =>
        `${metricValue(rowData, metric.field)} ${metric.unit}`,
    })),
  };

  const columns: Column<AdminUserConsumptionItem>[] = [
    {
      field: "userName",
      title: "کاربر / میزکار",
      render: ({ rowData }) => (
        <div className="gap-4x flex flex-col">
          <span className="text-font-brand body-base">{rowData.userName}</span>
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
    ...METRICS.map((metric) => ({
      field: metric.field,
      title: metric.title,
      render: ({ rowData }: { rowData: AdminUserConsumptionItem }) => (
        <DesktopMetric
          value={metricValue(rowData, metric.field)}
          unit={metric.unit}
        />
      ),
    })),
  ];

  return (
    <TableResponsive
      columns={columns}
      mobile={mobileCard}
      emptyState={{ title: "موردی یافت نشد" }}
    />
  );
};

export default AdminUserConsumptionTable;
