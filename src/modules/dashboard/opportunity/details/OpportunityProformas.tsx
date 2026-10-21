"use client";

import { IconAdd } from "icons";
import { useRouter } from "next/navigation";
import Button from "st/components/Button";
import { ListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";
import PerformaInvoicesTable from "@/modules/dashboard/performaInvoices/list/PerformaInvoicesTable";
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
    <ListContainer
      url={GetApi.proformas.url}
      queryKey={[...GetApi.proformas.key, "opportunity", opportunity.id]}
      params={{ salesOpportunityId: opportunity.id }}
    >
      <div className="gap-16x flex flex-col">
        <div className="flex justify-end">
          <Button
            iconLeft={<IconAdd className="shrink-0" />}
            onPress={openForm}
            className="w-full sm:w-auto"
          >
            افزودن پیش‌فاکتور جدید
          </Button>
        </div>
        <PerformaInvoicesTable />
      </div>
    </ListContainer>
  );
};

export default OpportunityProformas;
