"use client";

import DesignVersions from "@/modules/dashboard/customers/details/components/DesignVersions";
import {
  IconAdd,
  IconArrowLeft,
  IconRulerPen,
  IconWalletMoney,
} from "icons";
import Link from "next/link";
import { useParams } from "next/navigation";
import Button from "st/components/Button";
import RUnderlineTabs from "st/components/Tab/RUnderlineTabs";
import { AllTab } from "st/constants/tabular";
import CustomerJourney from "./CustomerJourney";
import { getOpportunityDetail } from "./mockOpportunity";
import OpportunityBasicInfoCard from "./OpportunityBasicInfoCard";
import OpportunityDescriptionCard from "./OpportunityDescriptionCard";

const listHref =
  typeof AllTab.Opportunity.link === "string"
    ? AllTab.Opportunity.link
    : "/dashboard/opportunity";

const OpportunityDetail = () => {
  const { id } = useParams<{ id: string }>();
  const opportunity = getOpportunityDetail(id);

  if (!opportunity) {
    return (
      <div className="p-16x gap-16x flex flex-col">
        <p className="body-base">فرصت فروش یافت نشد.</p>
        <Link href={listHref}>
          <Button color="ghost" iconLeft={<IconArrowLeft />}>
            بازگشت به لیست فرصت‌ها
          </Button>
        </Link>
      </div>
    );
  }

  const headerActions = (
    <>
      <Button variant="outlined" className="w-full sm:w-auto">
        اعطای وام
      </Button>

      <Button
        variant="outlined"
        color="ghost"
        className="w-full sm:w-auto"
        iconLeft={<IconWalletMoney />}
      >
        افزودن پیش‌فاکتور
      </Button>
      <Button color="secondary" className="w-full sm:w-auto">
        قیمت‌گذاری
      </Button>
      <Button className="w-full sm:w-auto" iconLeft={<IconRulerPen />}>
        طراحی جدید
      </Button>
    </>
  );

  return (
    <>
      <div className="gap-8x p-16x sticky top-0 z-10 flex flex-col bg-white shadow sm:hidden">
        <div className="gap-8x flex">
          <Button
            color="secondary"
            className="w-full"
            iconLeft={<IconWalletMoney />}
          >
            افزودن پیش‌فاکتور
          </Button>
          <Button className="w-full" iconLeft={<IconAdd />}>
            طراحی جدید
          </Button>
        </div>
        <Link href={listHref} className="w-full">
          <Button color="ghost" className="w-full" iconLeft={<IconArrowLeft />}>
            بازگشت به لیست فرصت‌های فروش
          </Button>
        </Link>
        <Button variant="outlined" color="primary" className="w-full">
          اعطای وام
        </Button>
      </div>

      <div className="px-16x gap-32x mb-16x flex flex-col">
        <div className="gap-16x flex flex-col justify-between lg:flex-row lg:items-start">
          <div className="gap-8x flex flex-col">
            <div className="gap-8x flex items-center">
              <h5 className="heading-b5">{opportunity.title}</h5>
            </div>
            <p className="body-base text-font-neutral">
              {opportunity.customer}
            </p>
          </div>

          <div className="gap-8x sm:gap-16x hidden flex-wrap items-center sm:flex">
            {headerActions}
            <Link href={listHref}>
              <Button color="ghost" iconLeft={<IconArrowLeft />}>
                بازگشت به لیست فرصت‌ها
              </Button>
            </Link>
          </div>
        </div>

        <CustomerJourney activeStageId={opportunity.stageId} />

        <RUnderlineTabs
          ariaLabel="بخش‌های فرصت فروش"
          tabPanelClassName="pt-16x"
          items={[
            {
              id: "basic",
              label: "مشخصات پایه",
              render: (
                <div className="gap-16x grid grid-cols-1  xl:grid-cols-2">
                  <OpportunityBasicInfoCard opportunity={opportunity} />
                  <OpportunityDescriptionCard
                    description={opportunity.description}
                  />
                </div>
              ),
            },
            { id: "proformas", label: "پیش‌فاکتورها" },
            {
              id: "designs",
              label: "نسخه‌های طراحی",
              render: <DesignVersions />,
            },
            { id: "followups", label: "پیگیری‌های مشتری" },
          ]}
        />
      </div>
    </>
  );
};

export default OpportunityDetail;
