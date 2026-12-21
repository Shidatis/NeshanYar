import ProactiveErrors from "@/modules/admin/proactive-support/ProactiveErrors";
import type { Metadata } from "next";
import { ListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";

export const metadata: Metadata = {
  title: AllTab.adminProactiveSupportErrors.label,
};

const page = () => {
  return (
    <ListContainer
      url={GetApi.adminProactiveSupportErrors.url}
      queryKey={GetApi.adminProactiveSupportErrors.key}
      urlFilterPrefix="f_"
      urlFilterKeys={["search", "sort", "urgentOnly"]}
      defaultFilters={{ sort: "newest" }}
    >
      <ProactiveErrors />
    </ListContainer>
  );
};

export default page;
