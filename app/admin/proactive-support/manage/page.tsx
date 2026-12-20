import ProactiveManage from "@/modules/admin/proactive-support/ProactiveManage";
import type { Metadata } from "next";
import { ListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";
import { DefaultPageProps } from "st/types/elementTypes";

export const metadata: Metadata = {
  title: AllTab.adminProactiveSupportManage.label,
};

const page = async ({ searchParams }: DefaultPageProps) => {
  const query = await searchParams;
  const kind = query.kind === "error" ? "error" : "signal";

  return (
    <ListContainer
      url={GetApi.adminProactiveSupportRules.url}
      queryKey={[...GetApi.adminProactiveSupportRules.key, kind]}
      params={{ kind }}
      needParamsForFetch={["kind"]}
      urlFilterPrefix="f_"
      urlFilterKeys={["search", "sort", "group", "enabled", "priority"]}
      defaultFilters={{ sort: "newest" }}
    >
      <ProactiveManage kind={kind} />
    </ListContainer>
  );
};

export default page;
