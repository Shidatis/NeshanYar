import AdminConsumption from "@/modules/admin/consumption/AdminConsumption";
import type { Metadata } from "next";
import { ListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";

export const metadata: Metadata = {
  title: AllTab.adminConsumption.label,
};

const page = () => {
  return (
    <ListContainer
      url={GetApi.adminAiDesigns.url}
      queryKey={GetApi.adminAiDesigns.key}
      defaultPageSize={10}
      defaultFilters={{ sort: "newest" }}
      urlFilterKeys={["search", "sort"]}
      urlFilterPrefix="f_"
    >
      <AdminConsumption />
    </ListContainer>
  );
};

export default page;
