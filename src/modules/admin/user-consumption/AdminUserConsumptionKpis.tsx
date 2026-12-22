"use client";

import KpiCard from "@/components/KpiCard";
import { useListContainer } from "st/components/ListContainer";
import {
  formatAsciiNumber,
  type AdminUserConsumptionListResponse,
  type AdminUserConsumptionSummary,
} from "./userConsumption.types";

const KPI_DESCRIPTION = "میانگین مجموع کاربران";

const KPI_ITEMS: Array<{
  key: keyof AdminUserConsumptionSummary;
  title: string;
  className?: string;
}> = [
  { key: "smsSentAvg", title: "پیامک ارسالی" },
  { key: "designRequestsAvg", title: "درخواست طراحی" },
  { key: "designActivityAvg", title: "زمان فعالیت طراحی" },
  { key: "documentsAvg", title: "اسناد ثبت شده" },
  { key: "priceCalculationsAvg", title: "محاسبه قیمت" },
  { key: "aiTokensAvg", title: "توکن هوش مصنوعی" },
  { key: "loanRequestsAvg", title: "درخواست وام" },
  { key: "paidLoansCountAvg", title: "تعداد وام پرداخت شده" },
  {
    key: "paidLoansAmountAvg",
    title: "مبلغ وام پرداخت شده",
    className: "col-span-2 lg:col-span-1",
  },
];

const AdminUserConsumptionKpis = () => {
  const { data } = useListContainer();
  const summary = (data as AdminUserConsumptionListResponse | undefined)?.data
    ?.summary;

  return (
    <div className="gap-16x grid grid-cols-2 lg:grid-cols-5">
      {KPI_ITEMS.map((item) => (
        <KpiCard
          key={item.key}
          title={item.title}
          value={
            typeof summary?.[item.key] === "number"
              ? formatAsciiNumber(summary[item.key])
              : "—"
          }
          description={KPI_DESCRIPTION}
          descriptionClassName="text-font-neutral"
          color="white"
          variant="outlined"
          className={item.className}
        />
      ))}
    </div>
  );
};

export default AdminUserConsumptionKpis;
