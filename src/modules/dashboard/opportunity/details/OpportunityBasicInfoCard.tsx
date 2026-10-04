"use client";

import DetailCard, {
  type DetailField,
} from "@/modules/dashboard/components/DetailCard";
import { IconBillList, IconChatLine, IconPen, IconPhone } from "icons";
import Button from "st/components/Button";
import { e2p, formatNumber } from "st/utils/parser";
import type { OpportunityDetailData } from "./types";

type OpportunityBasicInfo = {
  title: string;
  customerType: string;
  phone: string;
  registeredAt: string;
  projectValue: string;
  accountManager: string;
  lastInteraction: string;
};

const fields: DetailField<OpportunityBasicInfo>[] = [
  { field: "title", label: "نام فرصت فروش" },
  { field: "customerType", label: "نوع مشتری" },
  {
    field: "phone",
    label: "شماره تماس",
    render: ({ value }) => <span dir="ltr">{e2p(String(value ?? ""))}</span>,
  },
  { field: "registeredAt", label: "تاریخ ثبت‌نام" },
  { field: "projectValue", label: "ارزش تقریبی پروژه" },
  { field: "accountManager", label: "مسئول پرونده" },
  { field: "lastInteraction", label: "آخرین تعامل", cols: 2 },
];

type Props = {
  opportunity: OpportunityDetailData;
};

const OpportunityBasicInfoCard = ({ opportunity }: Props) => {
  const data: OpportunityBasicInfo = {
    title: opportunity.title,
    customerType: opportunity.customerType,
    phone: opportunity.phone,
    registeredAt: opportunity.registeredAt,
    projectValue: `${formatNumber(opportunity.projectValue)} تومان`,
    accountManager: opportunity.accountManager,
    lastInteraction: opportunity.lastInteraction,
  };

  return (
    <DetailCard
      title="مشخصات پایه"
      icon={<IconBillList />}
      data={data}
      fields={fields}
      viewFooter={
        <div className="gap-8x flex w-full flex-col justify-between  sm:flex-row">
          <Button variant="outlined" color="ghost" iconLeft={<IconPen />}>
            ویرایش اطلاعات فرصت فروش
          </Button>
          <div className="gap-8x flex">
            <Button color="ghost" iconLeft={<IconChatLine color="" />}>
              ارسال پیامک
            </Button>
            <Button color="ghost" iconLeft={<IconPhone color="" />}>
              تماس با مشتری
            </Button>
          </div>
        </div>
      }
    />
  );
};

export default OpportunityBasicInfoCard;
