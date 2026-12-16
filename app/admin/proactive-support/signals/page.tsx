import ProactiveSignals from "@/modules/admin/proactive-support/ProactiveSignals";
import type { Metadata } from "next";
import { ListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";

export const metadata: Metadata = {
  title: AllTab.adminProactiveSupportSignals.label,
};

const page = () => {
  return (
    <ListContainer
      url={GetApi.adminProactiveSupportSignals.url}
      queryKey={GetApi.adminProactiveSupportSignals.key}
      urlFilterPrefix="f_"
      urlFilterKeys={[
        "search",
        "sort",
        "urgentOnly",
        "group",
        "code",
        "userId",
        "workspaceId",
      ]}
      defaultFilters={{ sort: "newest" }}
    >
      <ProactiveSignals />
    </ListContainer>
  );
};

export default page;
