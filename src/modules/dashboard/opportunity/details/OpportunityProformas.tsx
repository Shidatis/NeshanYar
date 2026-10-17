"use client";

import { IconAdd } from "icons";
import { useRouter } from "next/navigation";
import Button from "st/components/Button";
import { AllTab } from "st/constants/tabular";
import type { SalesOpDetail } from "../opportunity.types";

type Props = {
  opportunity: Pick<
    SalesOpDetail,
    "id" | "title" | "customerId" | "customerName"
  >;
};

const OpportunityProformas = ({ opportunity }: Props) => {
  const router = useRouter();

  const openForm = () => {
    const params = new URLSearchParams({
      opportunityId: opportunity.id,
      opportunityTitle: opportunity.title,
    });
    if (opportunity.customerId) {
      params.set("customerId", opportunity.customerId);
      params.set("customerName", opportunity.customerName ?? "");
    }
    router.push(`${AllTab.performaInvoicesForm.link}?${params}`);
  };

  return (
    <div className="flex justify-center">
      <div className="bg-surface-default rounded-16r p-24x gap-24x flex flex-col items-center text-center">
        <div className="gap-8x flex flex-col items-center">
          <h6 className="heading-b6 text-font-default">
            هنوز پیش‌فاکتوری ثبت نشده است
          </h6>
          <p className="body-base text-font-neutral">
            پیش‌فاکتورهای مرتبط با این فرصت فروش پس از ثبت، در این بخش نمایش
            داده می‌شوند.
          </p>
        </div>
        <Button iconLeft={<IconAdd className="shrink-0" />} onPress={openForm}>
          افزودن پیش‌فاکتور جدید
        </Button>
      </div>
    </div>
  );
};

export default OpportunityProformas;
