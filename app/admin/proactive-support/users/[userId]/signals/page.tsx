import ProactiveUserReview from "@/modules/admin/proactive-support/ProactiveUserReview";
import type { Metadata } from "next";
import { ListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";
import { DefaultPageProps } from "st/types/elementTypes";

export const metadata: Metadata = {
  title: "بررسی وضعیت",
};

const page = async ({
  params,
  searchParams,
}: DefaultPageProps<{ userId: string }>) => {
  const { userId } = await params;
  const query = await searchParams;
  const userName =
    typeof query.userName === "string" ? query.userName : undefined;
  const workspaceName =
    typeof query.workspaceName === "string" ? query.workspaceName : undefined;
  const workspaceId =
    typeof query.workspaceId === "string" ? query.workspaceId : "";

  return (
    <ListContainer
      url={GetApi.adminProactiveSupportUserSignals.url(userId)}
      queryKey={GetApi.adminProactiveSupportUserSignals.key(
        userId,
        workspaceId,
      )}
      params={{ workspaceId }}
      needParamsForFetch={["workspaceId"]}
      urlFilterPrefix="f_"
      urlFilterKeys={["search", "sort"]}
      defaultFilters={{ sort: "newest" }}
    >
      <ProactiveUserReview
        userId={userId}
        tab="signals"
        workspaceId={workspaceId}
        userName={userName}
        workspaceName={workspaceName}
      />
    </ListContainer>
  );
};

export default page;
