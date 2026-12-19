export type ProactiveUserReviewTab = "signals" | "errors";

export const proactiveUserReviewHref = (
  userId: string,
  tab: ProactiveUserReviewTab,
  query?: { userName?: string; workspaceName?: string; workspaceId?: string },
) => {
  const params = new URLSearchParams();
  if (query?.workspaceId) params.set("workspaceId", query.workspaceId);
  if (query?.userName) params.set("userName", query.userName);
  if (query?.workspaceName) params.set("workspaceName", query.workspaceName);
  const qs = params.toString();
  return `/admin/proactive-support/users/${userId}/${tab}${qs ? `?${qs}` : ""}`;
};
