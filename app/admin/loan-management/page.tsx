"use client";

import LoanManagement from "@/modules/admin/loans/LoansManagement";
import { ListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";

const LoanManagementPage = () => {
  const URL_FILTER_KEYS = ["search", "status", "sortBy", "planId"] as const;

  return (
    <ListContainer
      url={GetApi.adminLoans.url}
      queryKey={GetApi.adminLoans.key}
      urlFilterPrefix="f_"
      urlFilterKeys={URL_FILTER_KEYS}
    >
      <LoanManagement />
    </ListContainer>
  );
};

export default LoanManagementPage;
