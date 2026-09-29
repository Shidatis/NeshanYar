"use client";

import { IconWalletMoney } from "icons";
import Button from "st/components/Button";
import DetailCard, {
  DetailField,
} from "@/modules/dashboard/components/DetailCard";

type CustomerFinancialSummary = {
  totalFacilities: string;
  remainingDebt: string;
  activeProjects: string;
  salesOpportunities: string;
};

const MOCK_FINANCIAL: CustomerFinancialSummary = {
  totalFacilities: "۸۰ میلیارد تومان",
  remainingDebt: "۳۲ میلیارد تومان",
  activeProjects: "۱ پروژه فعال",
  salesOpportunities: "ندارد",
};

const fields: DetailField<CustomerFinancialSummary>[] = [
  {
    field: "totalFacilities",
    label: "مجموع تسهیلات دریافتی:",
  },
  {
    field: "remainingDebt",
    label: "مانده اصل بدهی تسهیلات:",
  },
  {
    field: "activeProjects",
    label: "تعداد پروژه‌های فعال:",
  },
  {
    field: "salesOpportunities",
    label: "فرصت‌های فروش",
  },
];

const CustomerFinancialSummaryCard = () => {
  return (
    <DetailCard
      title="خلاصه وضعیت مالی مشتری"
      icon={<IconWalletMoney />}
      data={MOCK_FINANCIAL}
      fields={fields}
      viewFooter={
        <div className="flex items-center">
          <Button type="button" color="ghost">
            مشاهده اقساط وام
          </Button>
        </div>
      }
    />
  );
};

export default CustomerFinancialSummaryCard;
