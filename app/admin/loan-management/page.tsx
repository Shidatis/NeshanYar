"use client";

import LoanManagement from "@/modules/admin/loans/LoansManagement";
import { ListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";

const LoanManagementPage = () => {
  const URL_FILTER_KEYS = ["search", "status", "tab"] as const;

  return (
    <ListContainer
      url={GetApi.customers.url}
      queryKey={GetApi.customers.key}
      urlFilterPrefix="f_"
      urlFilterKeys={URL_FILTER_KEYS}
    >
      <LoanManagement />
    </ListContainer>
  );
};

export default LoanManagementPage;
