import ProactiveLogs from "@/modules/admin/proactive-support/ProactiveLogs";
import type { Metadata } from "next";
import { ListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";

export const metadata: Metadata = {
  title: AllTab.adminProactiveSupportActivity.label,
};

const page = () => {
  return (
    <ListContainer
      url={GetApi.adminProactiveSupportLogs.url}
      queryKey={GetApi.adminProactiveSupportLogs.key}
      urlFilterPrefix="f_"
      urlFilterKeys={["search", "sort", "status", "section"]}
      defaultFilters={{ sort: "newest" }}
    >
      <ProactiveLogs />
    </ListContainer>
  );
};

export default page;
