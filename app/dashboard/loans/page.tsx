import Loans from "@/modules/dashboard/loans/Loans";
import { Metadata } from "next";
import { ListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";
export const metadata: Metadata = {
  title: "وام‌ها",
};
const URL_FILTER_KEYS = ["search", "status", "tab"] as const;
const LoansPage = () => {
  return (
    <ListContainer
      url={GetApi.customers.url}
      queryKey={GetApi.customers.key}
      urlFilterPrefix="f_"
      urlFilterKeys={URL_FILTER_KEYS}
    >
      <Loans />
    </ListContainer>
  );
};

export default LoansPage;
