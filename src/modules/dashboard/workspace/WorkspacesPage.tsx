"use client";

import {
  formatSubscriptionPlanTitle,
  getRemainingPlanDays,
} from "@/modules/dashboard/subscription/SubscriptionBanner";
import BuySubscriptionModal from "@/modules/dashboard/wallet/BuySubscriptionModal";
import { canAccessWallet } from "@/modules/dashboard/wallet/canAccessWallet";
import ChargeWalletModal from "@/modules/dashboard/wallet/ChargeWalletModal";
import type { CurrentSubscriptionResponse } from "@/modules/dashboard/wallet/wallet.types";
import {
  IconAdd,
  IconArrowLeft,
  IconCrown,
  IconInfoCircle,
  IconLogout2,
  IconSettings,
  IconTrashBin,
  IconUserPlus,
  IconUsersGroupRounded,
  IconWalletMoney,
  IconWidget3,
} from "icons";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Key } from "react-aria-components";
import ActionMenu, { type ActionMenuItem } from "st/components/ActionMenu";
import Badge from "st/components/Badge";
import Button from "st/components/Button";
import FilterDropDown from "st/components/Form/Combobox/components/FilterDropDown";
import RestSync from "st/components/RestSync";
import { SearchBar } from "st/components/Table";
import { GetApi, SendApi } from "st/constants/api";
import { useModalRef } from "st/hooks/ModalRef";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import {
  needsWorkspaceChoice,
  resolveWorkspaceReturnRedirect,
  WORKSPACE_INVITATION_PARAM,
} from "st/lib/auth-redirect";
import { useUserStore } from "st/store/user";
import { cn } from "st/utils/utils";
import {
  openDeleteWorkspaceConfirm,
  openLeaveWorkspaceConfirm,
} from "./LeaveWorkspaceConfirm";
import { openMyInvitations } from "./MyInvitations";
import { openUserManagement } from "./UserManagement";
import { openWorkspaceForm } from "./WorkspaceForm";
import { openWorkspaceUserForm } from "./WorkspaceUserForm";
import {
  useSyncActiveWorkspace,
  useWorkspaceMembers,
  useWorkspaces,
} from "./useWorkspaceApi";
import {
  canManageWorkspaceMembers,
  getRoleLabel,
  WORKSPACE_ROLE_OPTIONS,
  type WorkspaceListItem,
} from "./workspace.types";

const ALL_ROLE_ID = "all";
const OWNER_ROLE_ID = "owner";

const ROLE_FILTER_TITLE = "نقش: همه نقش‌ها";
const ROLE_FILTER_ITEMS = [
  { id: ALL_ROLE_ID, label: ROLE_FILTER_TITLE },
  { id: OWNER_ROLE_ID, label: "مالک" },
  ...WORKSPACE_ROLE_OPTIONS,
];

const DotsVerticalIcon = () => (
  <svg
    width={20}
    height={20}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
  >
    <circle cx="12" cy="5" r="1.75" stroke="currentColor" strokeWidth="1.75" />
    <circle cx="12" cy="12" r="1.75" stroke="currentColor" strokeWidth="1.75" />
    <circle cx="12" cy="19" r="1.75" stroke="currentColor" strokeWidth="1.75" />
  </svg>
);

const MetaDot = () => (
  <span
    aria-hidden="true"
    className="bg-primary-500 inline-block size-2 shrink-0 rounded-full"
  />
);

const getWorkspaceRoleDisplay = (workspace: {
  isOwner: boolean;
  role: string;
}) => (workspace.isOwner ? "مالک" : getRoleLabel(workspace.role));

const WorkspacesPage = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const invitationId =
    searchParams.get(WORKSPACE_INVITATION_PARAM)?.trim() ?? "";
  const openedInvitationId = useRef<string | null>(null);
  const user = useUserStore((s) => s.user);
  const activeWorkspace = user?.activeWorkspace ?? null;
  const isSelectingOnEntry = needsWorkspaceChoice(user);
  const syncActiveWorkspace = useSyncActiveWorkspace();

  const buySubscriptionRef = useModalRef();
  const chargeWalletRef = useModalRef();

  const [selectingId, setSelectingId] = useState<string | null>(null);
  const [search, setSearch] = useState<string | undefined>();
  const [roleFilter, setRoleFilter] = useState<Key>(ALL_ROLE_ID);

  const { workspaces, invitations, isLoading, isError, isSuccess, refetch } =
    useWorkspaces();

  const activeWorkspaceId = activeWorkspace?.id ?? "";
  const canSeeWallet = canAccessWallet(activeWorkspace);
  const canManageActiveMembers = canManageWorkspaceMembers(activeWorkspace);

  const { data: subscriptionData } = useApiQuery<CurrentSubscriptionResponse>({
    url: GetApi.currentSubscription.url,
    queryKey: GetApi.currentSubscription.key,
    queryOptions: { enabled: Boolean(activeWorkspaceId) },
    hasToast: false,
  });

  const { members: activeMembers } = useWorkspaceMembers(activeWorkspaceId, {
    enabled: canManageActiveMembers,
  });

  const activeSubscription = subscriptionData?.data;
  const activePlanTitle = formatSubscriptionPlanTitle(activeSubscription);
  const activeDaysLeft = activeSubscription?.endsAt
    ? getRemainingPlanDays(activeSubscription.endsAt)
    : null;

  const pendingInvites = useMemo(
    () =>
      invitations.filter((invitation) => invitation.status === "pending")
        .length,
    [invitations],
  );

  const { activeMembersCount, pendingMembersCount } = useMemo(() => {
    let activeCount = 0;
    let pendingCount = 0;
    for (const member of activeMembers) {
      if (member.status === "pending" || member.invitationId) {
        pendingCount += 1;
      } else if (member.userId) {
        activeCount += 1;
      }
    }
    return { activeMembersCount: activeCount, pendingMembersCount: pendingCount };
  }, [activeMembers]);

  const canInviteUsers = workspaces.some(canManageWorkspaceMembers);

  const filteredWorkspaces = useMemo(() => {
    const query = search?.trim().toLowerCase() ?? "";
    return workspaces.filter((workspace) => {
      if (roleFilter === OWNER_ROLE_ID && !workspace.isOwner) return false;
      if (
        roleFilter !== ALL_ROLE_ID &&
        roleFilter !== OWNER_ROLE_ID &&
        workspace.role !== roleFilter
      ) {
        return false;
      }
      if (!query) return true;
      return workspace.name.toLowerCase().includes(query);
    });
  }, [workspaces, search, roleFilter]);

  const select = useApiMutation({
    url: "",
    method: "POST",
    successMessage: "میزکار با موفقیت انتخاب شد",
    successVariant: "info",
    onSuccess: async () => {
      setSelectingId(null);
      await syncActiveWorkspace();
      const requested =
        typeof window !== "undefined"
          ? new URLSearchParams(window.location.search).get("redirect")
          : null;
      const nextUrl = resolveWorkspaceReturnRedirect(
        useUserStore.getState().user,
        requested,
      );
      router.replace(nextUrl);
    },
    onError: () => setSelectingId(null),
  });

  const selectWorkspace = (workspace: WorkspaceListItem) => {
    setSelectingId(String(workspace.id));
    select.mutate(undefined, SendApi.selectWorkspace(String(workspace.id)));
  };

  const toRef = (workspace: WorkspaceListItem) => ({
    id: String(workspace.id),
    name: workspace.name,
  });

  const getRowMenuItems = (workspace: WorkspaceListItem): ActionMenuItem[] => {
    const canManage = canManageWorkspaceMembers(workspace);

    return [
      ...(canManage
        ? [
            {
              id: "members",
              label: "مدیریت اعضا",
              icon: IconUsersGroupRounded,
              onAction: () => openUserManagement(toRef(workspace)),
            } satisfies ActionMenuItem,
            {
              id: "settings",
              label: "تنظیمات میزکار",
              icon: IconSettings,
              onAction: () =>
                openWorkspaceForm({
                  mode: "edit",
                  workspace: toRef(workspace),
                }),
            } satisfies ActionMenuItem,
            {
              id: "invite",
              label: "دعوت کاربر",
              icon: IconUserPlus,
              onAction: () =>
                openWorkspaceUserForm({
                  mode: "add",
                  workspaceId: String(workspace.id),
                  lockWorkspace: true,
                }),
            } satisfies ActionMenuItem,
            {
              id: "buy",
              label: "خرید اشتراک",
              icon: IconCrown,
              onAction: () =>
                buySubscriptionRef.current.open({
                  workspaceId: String(workspace.id),
                }),
            } satisfies ActionMenuItem,
          ]
        : []),
      workspace.isOwner
        ? {
            id: "delete",
            label: "حذف میزکار",
            icon: IconTrashBin,
            tone: "danger",
            onAction: () => openDeleteWorkspaceConfirm(toRef(workspace)),
          }
        : {
            id: "leave",
            label: "ترک میزکار",
            icon: IconLogout2,
            tone: "danger",
            onAction: () => openLeaveWorkspaceConfirm(toRef(workspace)),
          },
    ];
  };

  const openCreateWorkspace = () => openWorkspaceForm({ mode: "create" });
  const openInviteUser = () => openWorkspaceUserForm({ mode: "add" });

  useEffect(() => {
    if (!invitationId || openedInvitationId.current === invitationId) return;
    openedInvitationId.current = invitationId;
    openMyInvitations();
  }, [invitationId]);

  return (
    <>
      {/* Mobile sticky action bar */}
      <div className="gap-8x p-16x bg-surface-defaultWhite sticky top-0 z-30 flex flex-col shadow sm:hidden">
        <Button
          color="primary"
          className="w-full"
          iconLeft={<IconAdd />}
          onPress={openCreateWorkspace}
        >
          میزکار جدید
        </Button>
        {canInviteUsers ? (
          <Button
            color="primary"
            variant="outlined"
            className="w-full"
            iconLeft={<IconUserPlus />}
            onPress={openInviteUser}
          >
            دعوت کاربر
          </Button>
        ) : null}
      </div>

      <div className="gap-16x p-16x flex min-w-0 flex-col">
        {/* Page header */}
        <div className="gap-16x flex flex-col justify-between sm:flex-row sm:items-center">
          <div className="gap-8x flex flex-col">
            <div className="gap-8x flex items-center">
              <IconWidget3 className="shrink-0" />
              <h5 className="heading-b5">مدیریت میزکارها</h5>
            </div>
            <p className="body-base text-font-neutral">
              افزودن، حذف یا ورود به میزکارهای موجود در پروفایل شما
            </p>
          </div>

          <div className="gap-12x hidden shrink-0 items-center sm:flex">
            {canInviteUsers ? (
              <Button
                color="primary"
                variant="outlined"
                iconLeft={<IconUserPlus />}
                onPress={openInviteUser}
              >
                دعوت کاربر
              </Button>
            ) : null}
            <Button
              color="primary"
              iconLeft={<IconAdd />}
              onPress={openCreateWorkspace}
            >
              میزکار جدید
            </Button>
          </div>
        </div>

        {isSelectingOnEntry ? (
          <div className="bg-surface-accentSubtle text-font-accent rounded-8r p-12x gap-8x flex items-start">
            <IconInfoCircle
              className="mt-2x shrink-0"
              width={20}
              height={20}
            />
            <p className="body-base">
              برای استفاده از امکانات سایت ابتدا میزکار مورد نظر را انتخاب کنید
            </p>
          </div>
        ) : null}

        {/* Active workspace summary card (only when an active workspace is selected) */}
        {activeWorkspace ? (
          <section className="rounded-16r border-border-subtle bg-surface-defaultWhite p-16x md:p-24x gap-16x flex flex-col border md:flex-row md:items-center md:justify-between">
            <div className="gap-16x flex min-w-0 flex-1 flex-col">
              <div className="gap-12x flex flex-col">
                <div>
                  <Badge variant="outlined" color="accent" size="sm">
                    میزکار فعال
                  </Badge>
                </div>
                <h6 className="heading-b5 text-font-default">
                  {activeWorkspace.name}
                </h6>
                <div className="gap-8x body-base text-font-neutral flex flex-wrap items-center">
                  <span>{getWorkspaceRoleDisplay(activeWorkspace)}</span>
                  {activePlanTitle ? (
                    <>
                      <MetaDot />
                      <span>{activePlanTitle}</span>
                    </>
                  ) : null}
                  {activeDaysLeft !== null ? (
                    <>
                      <MetaDot />
                      <span>{`${String(activeDaysLeft)} روز باقی‌مانده`}</span>
                    </>
                  ) : null}
                </div>
              </div>

              {canManageActiveMembers || canSeeWallet ? (
                <div className="gap-12x flex flex-col sm:flex-row">
                  {canManageActiveMembers ? (
                    <Button
                      color="primary"
                      iconLeft={<IconCrown />}
                      onPress={() =>
                        buySubscriptionRef.current.open({
                          workspaceId: String(activeWorkspace.id),
                        })
                      }
                    >
                      خرید اشتراک
                    </Button>
                  ) : null}
                  {canSeeWallet ? (
                    <Button
                      color="primary"
                      variant="outlined"
                      iconLeft={<IconWalletMoney />}
                      onPress={() => chargeWalletRef.current.open()}
                    >
                      افزایش موجودی
                    </Button>
                  ) : null}
                </div>
              ) : null}
            </div>

            <Image
              src="/images/workspace.webp"
              alt=""
              width={220}
              height={165}
              className="mx-auto h-[165px] w-[220px] shrink-0 object-contain md:mx-0"
            />
          </section>
        ) : null}

        <div
          className={cn(
            "gap-16x grid grid-cols-1 items-start",
            !isSelectingOnEntry &&
              "lg:grid-cols-[minmax(0,1fr)_minmax(16rem,22rem)]",
          )}
        >
        {/* Workspaces list card */}
        <section className="rounded-16r border-border-subtle bg-surface-default p-16x md:p-20x gap-16x flex flex-col border">
          <div className="gap-8x flex items-center">
            <h6 className="heading-b6 text-font-default">مدیریت میزکارها</h6>
            <Badge color="primary" variant="filled" size="sm">
              {String(filteredWorkspaces.length)}
            </Badge>
          </div>

          <div className="gap-12x flex flex-col sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
              <SearchBar
                placeholder="جستجو براساس میزکار ..."
                search={search}
                onSearchChange={setSearch}
                clear
              />
            </div>
            <div className="sm:w-56">
              <FilterDropDown
                title={ROLE_FILTER_TITLE}
                items={ROLE_FILTER_ITEMS}
                value={roleFilter}
                onChange={(item) => setRoleFilter(item?.id ?? ALL_ROLE_ID)}
              />
            </div>
          </div>

          <RestSync
            isLoading={isLoading}
            isError={isError}
            isSuccess={isSuccess}
            refetch={() => {
              void refetch();
            }}
          >
            {filteredWorkspaces.length === 0 ? (
              <div className="rounded-12r border-border-subtle bg-surface-defaultWhite p-24x border text-center">
                <p className="body-base text-font-neutral">میزکاری یافت نشد</p>
              </div>
            ) : (
              <ul className="rounded-12r border-border-subtle bg-surface-defaultWhite divide-border-subtle divide-y overflow-hidden border">
                {filteredWorkspaces.map((workspace) => {
                  const isActiveRow =
                    workspace.isActive ||
                    (activeWorkspace != null &&
                      String(workspace.id) === String(activeWorkspace.id));
                  const isRowSelecting =
                    select.isPending && selectingId === String(workspace.id);
                  const canBuySubscription =
                    canManageWorkspaceMembers(workspace);

                  return (
                    <li
                      key={workspace.id}
                      aria-current={isActiveRow ? "true" : undefined}
                      className={cn(
                        "p-16x gap-16x flex flex-col justify-between transition-colors md:flex-row md:items-center",
                        isActiveRow
                          ? "bg-surface-brandSubtle"
                          : "bg-surface-defaultWhite",
                      )}
                    >
                      <div className="gap-8x flex min-w-0 flex-col">
                        <div className="gap-8x flex flex-wrap items-center">
                          <p
                            className="heading-b6 text-font-default truncate"
                            title={workspace.name}
                          >
                            {workspace.name}
                          </p>
                          {isActiveRow ? (
                            <Badge variant="outlined" color="accent" size="sm">
                              میزکار فعال
                            </Badge>
                          ) : null}
                        </div>

                        <div className="gap-8x body-base text-font-neutral flex flex-wrap items-center">
                          <span>{getWorkspaceRoleDisplay(workspace)}</span>
                          {isActiveRow && activePlanTitle ? (
                            <>
                              <MetaDot />
                              <span>{activePlanTitle}</span>
                            </>
                          ) : null}
                          {isActiveRow && activeDaysLeft !== null ? (
                            <>
                              <MetaDot />
                              <span>{`${String(activeDaysLeft)} روز باقی‌مانده`}</span>
                            </>
                          ) : null}
                        </div>
                      </div>

                      <div className="gap-8x grid grid-cols-[minmax(0,1fr)_auto] sm:flex sm:items-center">
                        {canBuySubscription ? (
                          <Button
                            color="primary"
                            variant="outlined"
                            className="w-full sm:w-auto"
                            onPress={() =>
                              buySubscriptionRef.current.open({
                                workspaceId: String(workspace.id),
                              })
                            }
                          >
                            خرید اشتراک
                          </Button>
                        ) : null}

                        <ActionMenu
                          ariaLabel={`عملیات میزکار ${workspace.name}`}
                          items={getRowMenuItems(workspace)}
                          trigger={
                            <Button
                              aria-label={`عملیات میزکار ${workspace.name}`}
                              color="secondary"
                              iconLeft={<DotsVerticalIcon />}
                              className={cn(
                                "shrink-0 sm:order-3",
                                !canBuySubscription && "col-start-2 row-start-1",
                              )}
                            />
                          }
                        />

                        <Button
                          color="primary"
                          className={cn(
                            "w-full sm:order-2 sm:w-auto",
                            canBuySubscription
                              ? "col-span-2"
                              : "col-start-1 row-start-1",
                          )}
                          isDisabled={isActiveRow || select.isPending}
                          isPending={isRowSelecting}
                          onPress={() => selectWorkspace(workspace)}
                        >
                          {isActiveRow ? "انتخاب شده" : "انتخاب میزکار"}
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </RestSync>
        </section>

        {!isSelectingOnEntry ? (
          <div className="gap-16x flex flex-col">
            <section className="rounded-16r border-border-subtle bg-surface-defaultWhite p-16x md:p-20x gap-16x flex flex-col justify-between border">
              <div className="gap-12x flex flex-col">
                <div className="gap-8x flex items-center">
                  <h6 className="heading-b6 text-font-default">دعوت‌های من</h6>
                  <Badge color="warning" variant="filled" size="sm">
                    {String(pendingInvites)}
                  </Badge>
                </div>
                <p className="body-base text-font-neutral">
                  {pendingInvites > 0
                    ? `${String(pendingInvites)} دعوت برای پیوستن به میزکار منتظر پاسخ شماست.`
                    : "دعوت در انتظاری ندارید."}
                </p>
              </div>
              <div>
                <Button
                  color="primary"
                  className="w-full sm:w-auto"
                  iconLeft={<IconArrowLeft />}
                  onPress={openMyInvitations}
                >
                  مشاهده دعوت‌ها
                </Button>
              </div>
            </section>

            {canManageActiveMembers && activeWorkspace ? (
              <section className="rounded-16r border-border-subtle bg-surface-defaultWhite p-16x md:p-20x gap-16x flex flex-col justify-between border">
                <div className="gap-12x flex flex-col">
                  <h6 className="heading-b6 text-font-default">
                    اعضای میزکار فعال
                  </h6>
                  <div className="gap-8x body-base text-font-neutral flex flex-wrap items-center">
                    <span>{`${String(activeMembersCount)} عضو فعال`}</span>
                    <MetaDot />
                    <span>{`${String(pendingMembersCount)} دعوت در انتظار`}</span>
                  </div>
                </div>
                <div>
                  <Button
                    color="primary"
                    className="w-full sm:w-auto"
                    iconLeft={<IconArrowLeft />}
                    onPress={() =>
                      openUserManagement({
                        id: String(activeWorkspace.id),
                        name: activeWorkspace.name,
                      })
                    }
                  >
                    مشاهده اعضا
                  </Button>
                </div>
              </section>
            ) : null}
          </div>
        ) : null}
        </div>
      </div>

      <BuySubscriptionModal ref={buySubscriptionRef} />
      <ChargeWalletModal ref={chargeWalletRef} />
    </>
  );
};

export default WorkspacesPage;
