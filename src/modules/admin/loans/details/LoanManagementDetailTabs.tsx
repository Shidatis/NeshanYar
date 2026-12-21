"use client";

import AuthenticationTab from "@/modules/admin/loans/details/tabs/AuthenticationTab";
import DocumentsTab from "@/modules/admin/loans/details/tabs/DocumentsTab";
import PersonalInformationTab from "@/modules/admin/loans/details/tabs/PersonalInformationTab";
import PlanTab from "@/modules/admin/loans/details/tabs/PlanTab";
import type { LoanManagementDetailData } from "@/modules/admin/loans/details/loanManagementDetail.types";
import RUnderlineTabs from "st/components/Tab/RUnderlineTabs";

type LoanManagementDetailTabsProps = {
  loanData?: LoanManagementDetailData;
};

const LoanManagementDetailTabs = ({
  loanData,
}: LoanManagementDetailTabsProps) => {
  return (
    <RUnderlineTabs
      ariaLabel="بخش‌های پرونده وام"
      defaultValue="authentication"
      tabPanelClassName="pt-16x"
      items={[
        {
          id: "authentication",
          label: "احراز هویت",
          render: <AuthenticationTab loanData={loanData} />,
        },
        {
          id: "plan",
          label: "انتخاب طرح",
          render: <PlanTab loanData={loanData} />,
        },
        {
          id: "personal-information",
          label: "اطلاعات فردی",
          render: <PersonalInformationTab loanData={loanData} />,
        },
        {
          id: "documents",
          label: "مدارک",
          render: <DocumentsTab loanData={loanData} />,
        },
      ]}
    />
  );
};

export default LoanManagementDetailTabs;
