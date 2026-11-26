import AccountingInvoices from "@/modules/accounting/invoices/AccountingInvoices";
import type { Metadata } from "next";
import { ListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";

export const metadata: Metadata = { title: AllTab.accountingInvoices.label };

const URL_FILTER_KEYS = [
  "search",
  "type",
  "status",
  "sort",
  "includeCancelled",
] as const;

export default function AccountingInvoicesPage() {
  return (
    <ListContainer
      url={GetApi.accountingInvoices.url}
      queryKey={GetApi.accountingInvoices.key}
      urlFilterPrefix="f_"
      urlFilterKeys={URL_FILTER_KEYS}
    >
      <AccountingInvoices />
    </ListContainer>
  );
}
