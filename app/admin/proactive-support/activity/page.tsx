import ProactiveLogs from "@/modules/admin/proactive-support/ProactiveLogs";
import type { Metadata } from "next";
import { InfiniteListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";

export const metadata: Metadata = {
  title: AllTab.adminProactiveSupportActivity.label,
};

const page = () => {
  return (
    <InfiniteListContainer
      url={GetApi.adminProactiveSupportLogs.url}
      queryKey={GetApi.adminProactiveSupportLogs.key}
      urlFilterPrefix="f_"
      urlFilterKeys={["search", "sort", "status", "section"]}
      defaultFilters={{ sort: "newest" }}
      defaultPageSize={10}
    >
      <ProactiveLogs />
    </InfiniteListContainer>
  );
};

export default page;
