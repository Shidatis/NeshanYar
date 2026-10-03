"use client";

import { IconWalletMoney } from "icons";
import DetailCard, {
  DetailField,
} from "@/modules/dashboard/components/DetailCard";
import Button from "st/components/Button";
import { formatNumber } from "st/utils/parser";
import { CustomerFinance } from "../customer";

const toman = (value?: number) =>
  value == null ? "—" : `${formatNumber(value)} تومان`;

const fields: DetailField<CustomerFinance>[] = [
  {
    field: "totalFacilitiesToman",
    label: "مجموع تسهیلات دریافتی:",
    render: ({ value }) => toman(value as number),
  },
  {
    field: "principalDebtToman",
    label: "مانده اصل بدهی تسهیلات:",
    render: ({ value }) => toman(value as number),
  },
  {
    field: "activeProjectCount",
    label: "تعداد پروژه‌های فعال:",
    render: ({ value }) =>
      value == null ? "—" : `${formatNumber(value as number)} پروژه فعال`,
  },
  {
    field: "salesOpportunityCount",
    label: "فرصت‌های فروش",
    render: ({ value }) =>
      value == null
        ? "—"
        : Number(value) === 0
          ? "ندارد"
          : `${formatNumber(value as number)} فرصت`,
  },
];

const blankFinance = {
  totalFacilitiesToman: undefined,
  principalDebtToman: undefined,
  activeProjectCount: undefined,
  salesOpportunityCount: undefined,
} as unknown as CustomerFinance;

const CustomerFinancialSummaryCard = ({
  finance,
}: {
  finance?: CustomerFinance;
}) => {
  return (
    <DetailCard
      title="خلاصه وضعیت مالی مشتری"
      icon={<IconWalletMoney />}
      data={finance ?? blankFinance}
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
