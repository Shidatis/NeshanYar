import AccountingUsers from "@/modules/accounting/AccountingUsers";
import type { Metadata } from "next";
import { ListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";

export const metadata: Metadata = { title: AllTab.accountingUsers.label };

export default function AccountingUsersPage() {
  return (
    <ListContainer url={GetApi.customers.url} queryKey={GetApi.customers.key}>
      <AccountingUsers />
    </ListContainer>
  );
}
