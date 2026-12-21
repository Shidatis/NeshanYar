import ProactiveUsers from "@/modules/admin/proactive-support/ProactiveUsers";
import type { Metadata } from "next";
import { ListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";

export const metadata: Metadata = {
  title: AllTab.adminProactiveSupportUsers.label,
};

const page = () => {
  return (
    <ListContainer
      url={GetApi.adminProactiveSupportUsers.url}
      queryKey={GetApi.adminProactiveSupportUsers.key}
      urlFilterPrefix="f_"
      urlFilterKeys={["search", "sort", "issue"]}
      defaultFilters={{ sort: "newest" }}
    >
      <ProactiveUsers />
    </ListContainer>
  );
};

export default page;
