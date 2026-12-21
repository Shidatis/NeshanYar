import AccountingParties from "@/modules/accounting/parties/AccountingParties";
import type { Metadata } from "next";
import { ListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";

export const metadata: Metadata = { title: AllTab.accountingParties.label };

const URL_FILTER_KEYS = ["search", "role", "sort"] as const;

export default function AccountingPartiesPage() {
  return (
    <ListContainer
      url={GetApi.accountingParties.url}
      queryKey={GetApi.accountingParties.key}
      urlFilterPrefix="f_"
      urlFilterKeys={URL_FILTER_KEYS}
    >
      <AccountingParties />
    </ListContainer>
  );
}
