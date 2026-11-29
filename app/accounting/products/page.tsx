import AccountingProducts from "@/modules/accounting/products/AccountingProducts";
import type { Metadata } from "next";
import { ListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";

export const metadata: Metadata = { title: AllTab.accountingProducts.label };

const URL_FILTER_KEYS = ["search", "isService", "isActive", "sort"] as const;

export default function AccountingProductsPage() {
  return (
    <ListContainer
      url={GetApi.accountingProducts.url}
      queryKey={GetApi.accountingProducts.key}
      urlFilterPrefix="f_"
      urlFilterKeys={URL_FILTER_KEYS}
    >
      <AccountingProducts />
    </ListContainer>
  );
}
