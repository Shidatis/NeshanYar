"use client";

import { IconAdd, IconUser } from "icons";
import { useState } from "react";
import Badge from "st/components/Badge";
import Button from "st/components/Button";
import {
  ChildLayerPanel,
  useIsChildLayerMobile,
} from "st/components/DashboardChildLayer";
import RestSync from "st/components/RestSync";
import { SendApi } from "st/constants/api";
import { useApiMutation } from "st/hooks/useApi";
import { cn } from "st/utils/utils";
import {
  openDeleteWorkspaceConfirm,
  openLeaveWorkspaceConfirm,
} from "./LeaveWorkspaceConfirm";
import { openMyInvitations } from "./MyInvitations";
import { useSyncActiveWorkspace, useWorkspaces } from "./useWorkspaceApi";
import type { WorkspaceListItem } from "./workspace.types";
import { openWorkspaceForm } from "./WorkspaceForm";
import { openWorkspaceUserForm } from "./WorkspaceUserForm";

type WorkspaceManagementProps = {
  onClose: () => void;
};

const WorkspaceManagement = ({ onClose }: WorkspaceManagementProps) => {
  const isMobile = useIsChildLayerMobile();
  const syncActiveWorkspace = useSyncActiveWorkspace();
  const [selectingId, setSelectingId] = useState<string | null>(null);

  const { workspaces, invitations, isLoading, isError, isSuccess, refetch } =
    useWorkspaces();

  const pendingInvites = invitations.filter(
    (invitation) => invitation.status === "pending",
  ).length;

  const select = useApiMutation({
    url: "",
    method: "POST",
    successMessage: "میزکار با موفقیت انتخاب شد",
    successVariant: "info",
    onSuccess: () => {
      setSelectingId(null);
      void syncActiveWorkspace();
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

  const actionRow = (
    <div className="gap-12x flex ">
      <Button
        color="ghost"
        variant="outlined"
        className="flex-1"
        iconLeft={<IconUser />}
        onPress={() => openWorkspaceUserForm({ mode: "add" })}
      >
        دعوت کاربر
      </Button>
      <Button
        color="primary"
        className="flex-1"
        iconLeft={<IconAdd />}
        onPress={() => openWorkspaceForm({ mode: "create" })}
      >
        افزودن میزکار جدید
      </Button>
    </div>
  );

  const invitationsButton = (
    <Button color="secondary" className="w-full" onPress={openMyInvitations}>
      {`مشاهده دعوت‌نامه‌های من ( ${String(pendingInvites)} دعوت در انتظار )`}
    </Button>
  );

  const list = (
    <div className="gap-12x flex flex-col">
      <div className="flex items-center justify-between">
        <p className="body-base">لیست میزکارها</p>
        <p className="body-xs text-font-neutral">
          {String(workspaces.length)} مورد
        </p>
      </div>

      {workspaces.length === 0 ? (
        <p className="body-base text-font-neutral py-16x text-center">
          میزکاری یافت نشد
        </p>
      ) : (
        <ul className="gap-12x flex flex-col">
          {workspaces.map((workspace) => (
            <li
              key={workspace.id}
              aria-current={workspace.isActive ? "true" : undefined}
              className={cn(
                "rounded-12r gap-12x p-12x flex items-center justify-between border",
                workspace.isActive
                  ? "border-border-brand bg-surface-brandSubtle"
                  : "border-border-subtle bg-surface-defaultWhite",
              )}
            >
              <div className="gap-8x flex min-w-0 items-center">
                <p
                  className={cn(
                    "heading-b6 min-w-0 truncate",
                    workspace.isActive && "text-font-brand",
                  )}
                  title={workspace.name}
                >
                  {workspace.name}
                </p>
                {workspace.isActive && (
                  <Badge variant="outlined" color="primary" size="sm">
                    فعال
                  </Badge>
                )}
              </div>
              <div className="gap-8x flex flex-wrap justify-end">
                <Button
                  color="ghost"
                  size="md"
                  onPress={() =>
                    openWorkspaceForm({
                      mode: "edit",
                      workspace: toRef(workspace),
                    })
                  }
                >
                  تنظیمات
                </Button>
                {!workspace.isActive && (
                  <Button
                    color="primary"
                    variant="outlined"
                    size="md"
                    className="px-12x"
                    isPending={
                      select.isPending && selectingId === String(workspace.id)
                    }
                    isDisabled={select.isPending}
                    onPress={() => selectWorkspace(workspace)}
                  >
                    انتخاب میزکار
                  </Button>
                )}
                {workspace.isOwner ? (
                  <Button
                    color="error"
                    variant="outlined"
                    size="md"
                    className="px-12x"
                    onPress={() => openDeleteWorkspaceConfirm(toRef(workspace))}
                  >
                    حذف میزکار
                  </Button>
                ) : (
                  <Button
                    color="error"
                    variant="outlined"
                    size="md"
                    className="px-12x"
                    onPress={() => openLeaveWorkspaceConfirm(toRef(workspace))}
                  >
                    ترک میزکار
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );

  return (
    <ChildLayerPanel
      title="مدیریت میزکارها"
      subtitle="افزودن، حذف یا ورود به میزکارهای موجود در پروفایل شما"
      onDismiss={onClose}
      backLabel="بازگشت به داشبورد"
      onBack={onClose}
      mobileTop={actionRow}
      footer={
        isMobile ? undefined : (
          <Button color="ghost" className="w-full" onPress={onClose}>
            لغو و بازگشت
          </Button>
        )
      }
    >
      <RestSync
        isLoading={isLoading}
        isError={isError}
        isSuccess={isSuccess}
        refetch={() => {
          void refetch();
        }}
      >
        {isMobile ? (
          <>
            {invitationsButton}
            {list}
          </>
        ) : (
          <>
            {list}
            {invitationsButton}
          </>
        )}
      </RestSync>

      {!isMobile && actionRow}
    </ChildLayerPanel>
  );
};

export default WorkspaceManagement;
