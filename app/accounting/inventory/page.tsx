import AccountingInventory from "@/modules/accounting/inventory/AccountingInventory";
import type { Metadata } from "next";
import { ListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";

export const metadata: Metadata = { title: AllTab.accountingInventory.label };

const URL_FILTER_KEYS = ["search", "isActive", "sort"] as const;

export default function AccountingInventoryPage() {
  return (
    <ListContainer
      url={GetApi.accountingInventory.url}
      queryKey={GetApi.accountingInventory.key}
      urlFilterPrefix="f_"
      urlFilterKeys={URL_FILTER_KEYS}
    >
      <AccountingInventory />
    </ListContainer>
  );
}
