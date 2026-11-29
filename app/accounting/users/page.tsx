import AccountingUsers from "@/modules/accounting/AccountingUsers";
import type { Metadata } from "next";
import { AllTab } from "st/constants/tabular";

export const metadata: Metadata = { title: AllTab.accountingUsers.label };

export default function AccountingUsersPage() {
  return <AccountingUsers />;
}
