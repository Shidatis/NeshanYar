"use client";

import BlockUserModal from "@/modules/admin/users/actions/BlockUserModal";
import ChangeUserRoleModal from "@/modules/admin/users/actions/ChangeUserRoleModal";
import SubscriptionRenew from "@/modules/admin/users/actions/SubscriptionRenew";
import AdminUserWorkspaceMenu from "@/modules/admin/users/details/AdminUserWorkspaceMenu";
import UserAccountManagementCard from "@/modules/admin/users/details/UserAccountManagementCard";
import UserBusinessInfoCard from "@/modules/admin/users/details/UserBusinessInfoCard";
import UserDetailsTabs from "@/modules/admin/users/details/UserDetailsTabs";
import UserUsageStatsCard from "@/modules/admin/users/details/UserUsageStatsCard";
import type {
  AdminUserDetailData,
  AdminUserWorkspaceDetailData,
} from "@/modules/admin/users/details/userDetails.types";
import { IconAdd, IconRefresh } from "icons";
import { useMemo, useState } from "react";
import BackButton from "st/components/BackButton";
import Button from "st/components/Button";
import { useListContainer } from "st/components/ListContainer";
import LoadingSpinner from "st/components/LoadingSpinner";
import { GetApi, SendApi } from "st/constants/api";
import { useModalRef } from "st/hooks/ModalRef";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import { useUserStore } from "st/store/user";
import { toJalali } from "st/utils/utils";

const CHANGEABLE_ROLES = new Set(["user", "seller"]);

const UserDetails = () => {
  const { data, isLoading } = useListContainer();
  const currentUserId = useUserStore((state) => state.user?.id);
  const renewSubscriptionRef = useModalRef();
  const blockUserRef = useModalRef();
  const changeRoleRef = useModalRef();
  const user = data?.data as AdminUserDetailData | undefined;
  const workspaces = useMemo(() => user?.workspaces ?? [], [user?.workspaces]);

  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState<string | null>(
    null,
  );

  const workspaceId = useMemo(() => {
    if (!workspaces.length) return "";

    const stillValid = workspaces.some(
      (workspace) => workspace.id === selectedWorkspaceId,
    );
    if (stillValid && selectedWorkspaceId != null) {
      return selectedWorkspaceId;
    }

    const preferred =
      workspaces.find((workspace) => workspace.isOwner) ?? workspaces[0];
    return preferred.id;
  }, [workspaces, selectedWorkspaceId]);

  const userId = user?.id ?? "";
  const canFetchWorkspace = Boolean(userId && workspaceId);
  const accountStatus = user?.accountStatus;

  const { mutate: unblockUser, isPending: isUnblocking } = useApiMutation({
    url: "",
    method: "POST",
    invalidateQueries: userId
      ? [GetApi.adminUsers.key, GetApi.adminUserDetail.key(userId)]
      : [GetApi.adminUsers.key],
  });

  const { data: filtersData } = useApiQuery<{
    data?: { roles?: { value: string; label: string }[] };
  }>({
    url: GetApi.adminUsersFilters.url,
    queryKey: GetApi.adminUsersFilters.key,
  });

  const roleOptionsFromApi = (filtersData?.data?.roles ?? []).map((item) => ({
    id: item.value,
    label: item.label,
  }));
  const roleOptions =
    roleOptionsFromApi.length > 0
      ? roleOptionsFromApi
      : [
          { id: "user", label: "کاربر" },
          { id: "seller", label: "فروشنده" },
        ];

  const canChangeRole =
    Boolean(userId) &&
    userId !== currentUserId &&
    CHANGEABLE_ROLES.has(user?.role ?? "");

  const { data: workspaceResponse, isLoading: isWorkspaceLoading } =
    useApiQuery<{ data?: AdminUserWorkspaceDetailData }>({
      url: canFetchWorkspace
        ? GetApi.adminUserWorkspaceDetail.url(userId, workspaceId)
        : "",
      queryKey: canFetchWorkspace
        ? GetApi.adminUserWorkspaceDetail.key(userId, workspaceId)
        : ["admin-user-workspace-detail-disabled"],
      queryOptions: { enabled: canFetchWorkspace },
    });

  const workspace = workspaceResponse?.data;
  const canRenewSubscription = workspace?.isOwner;

  if (isLoading) return <LoadingSpinner />;

  const renderRenewButton = (className?: string) =>
    canRenewSubscription ? (
      <Button
        className={className}
        onPress={() => {
          if (!user?.id) return;
          renewSubscriptionRef.current.open({ id: user.id });
        }}
        isDisabled={!user?.id}
        iconLeft={<IconRefresh className="shrink-0" />}
      >
        تمدید اشتراک
      </Button>
    ) : null;

  const renderNoteButton = (className?: string) => (
    <Button
      className={className}
      variant="outlined"
      iconLeft={<IconAdd className="shrink-0" />}
    >
      ثبت یادداشت
    </Button>
  );

  return (
    <>
      <div className="gap-32x flex flex-col">
        <div className="p-16x shadow-bDefault2 md:hidden">
          <BackButton fallbackHref="/admin/users" className="w-full" />
        </div>

        <div className="gap-16x px-16x flex flex-col md:hidden">
          {renderRenewButton("w-full")}
          {renderNoteButton("w-full")}
        </div>

        <div className="gap-16x px-16x flex flex-col md:px-0 lg:flex-row lg:items-start lg:justify-between">
          <div className="gap-8x flex flex-col">
            <h5 className="heading-b5">{user?.fullName || "جزئیات کاربر"}</h5>
            <div className="gap-8x md:gap-16x flex flex-col md:flex-row md:items-center">
              <p className="body-base text-font-neutral">
                {`تاریخ ثبت‌نام: ${user?.createdAt ? toJalali(user.createdAt) : "—"}`}
              </p>
              <p className="body-base text-font-neutral">
                {`شناسه کاربر: ${user?.id ?? "—"}`}
              </p>
            </div>
          </div>

          <div className="gap-8x hidden md:flex md:flex-row md:flex-wrap md:items-center">
            <AdminUserWorkspaceMenu
              workspaces={workspaces}
              selectedWorkspaceId={workspaceId}
              onSelect={setSelectedWorkspaceId}
            />
            {renderNoteButton()}
            {renderRenewButton()}
            <BackButton fallbackHref="/admin/users" className="shrink-0" />
          </div>
        </div>

        <div className="px-16x md:hidden">
          <AdminUserWorkspaceMenu
            workspaces={workspaces}
            selectedWorkspaceId={workspaceId}
            onSelect={setSelectedWorkspaceId}
            className="w-full"
          />
        </div>

        <div className="gap-16x px-16x grid grid-cols-1 items-start md:px-0 lg:grid-cols-3">
          <div className="gap-16x order-2 flex flex-col lg:order-1 lg:col-span-2">
            {isWorkspaceLoading && canFetchWorkspace ? (
              <LoadingSpinner />
            ) : (
              <UserBusinessInfoCard workspace={workspace} />
            )}
            <UserDetailsTabs userId={userId} workspaceId={workspaceId} />
          </div>
          <div className="gap-16x order-1 grid grid-cols-1 md:grid-cols-2 lg:order-2 lg:col-span-1 lg:grid-cols-1">
            <UserUsageStatsCard workspace={workspace} />
            <UserAccountManagementCard
              accountStatus={accountStatus}
              hasProductAccess={workspace?.hasProductAccess}
              role={user?.role}
              roleOptions={roleOptions}
              canChangeRole={canChangeRole}
              isPending={isUnblocking}
              onBlock={
                userId
                  ? () => blockUserRef.current.open({ id: userId })
                  : undefined
              }
              onUnblock={
                userId
                  ? () =>
                      unblockUser(undefined, SendApi.adminUnblockUser(userId))
                  : undefined
              }
              onChangeRole={
                userId
                  ? () =>
                      changeRoleRef.current.open({
                        id: userId,
                        role: user?.role,
                      })
                  : undefined
              }
            />
          </div>
        </div>
      </div>

      <SubscriptionRenew ref={renewSubscriptionRef} />
      <BlockUserModal ref={blockUserRef} />
      <ChangeUserRoleModal ref={changeRoleRef} />
    </>
  );
};

export default UserDetails;
