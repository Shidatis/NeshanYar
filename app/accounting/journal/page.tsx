import AccountingDocuments from "@/modules/accounting/documents/AccountingDocuments";
import type { Metadata } from "next";
import { ListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";

export const metadata: Metadata = { title: AllTab.accountingDocuments.label };

const URL_FILTER_KEYS = ["search", "sourceType", "sortDir"] as const;

export default function AccountingJournalPage() {
  return (
    <ListContainer
      url={GetApi.accountingDocuments.url}
      queryKey={GetApi.accountingDocuments.key}
      urlFilterPrefix="f_"
      urlFilterKeys={URL_FILTER_KEYS}
      defaultFilters={{ sortDir: "desc" }}
    >
      <AccountingDocuments />
    </ListContainer>
  );
}
