import AccountingFund from "@/modules/accounting/fund/AccountingFund";
import type { Metadata } from "next";
import { AllTab } from "st/constants/tabular";

export const metadata: Metadata = {
  title: AllTab.accountingFund.label,
};

export default function AccountingFundPage() {
  return <AccountingFund />;
}
