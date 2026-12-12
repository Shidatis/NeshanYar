import FinancialTransactions from "@/modules/dashboard/financial-transactions/FinancialTransactions";
import { Metadata } from "next";
import { ListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";

export const metadata: Metadata = {
  title: "تراکنش‌های مالی",
};

const URL_FILTER_KEYS = [
  "search",
  "status",
  "type",
  "from",
  "to",
  "sort",
] as const;

const page = () => {
  return (
    <ListContainer
      url={GetApi.financialTransactions.url}
      queryKey={GetApi.financialTransactions.key}
      defaultPageSize={10}
      urlFilterPrefix="f_"
      urlFilterKeys={URL_FILTER_KEYS}
    >
      <FinancialTransactions />
    </ListContainer>
  );
};

export default page;
