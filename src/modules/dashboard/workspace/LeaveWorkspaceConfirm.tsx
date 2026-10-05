"use client";

import { IconDangerTriangle } from "icons";
import Button from "st/components/Button";
import { openChildLayerAction } from "st/components/DashboardChildLayer";
import { SendApi } from "st/constants/api";
import { useApiMutation } from "st/hooks/useApi";
import { useSyncActiveWorkspace } from "./useWorkspaceApi";
import type { WorkspaceRef } from "./workspace.types";

export type WorkspaceExitMode = "leave" | "delete";

type LeaveWorkspaceConfirmProps = {
  workspace: WorkspaceRef;
  mode?: WorkspaceExitMode;
  onClose: () => void;
};

const COPY: Record<
  WorkspaceExitMode,
  {
    heading: (name: string) => string;
    description: string;
    confirm: string;
    success: (name: string) => string;
  }
> = {
  leave: {
    heading: (name) => `از میزکار «${name}» خارج می‌شوید!`,
    description:
      "با خروج از این میزکار، دسترسی شما به اطلاعات آن قطع می‌شود. برای بازگشت مجدد باید درخواست جدید ارسال کنید یا از طرف مدیر اصلی دوباره دعوت شوید.",
    confirm: "ترک میزکار",
    success: (name) => `از میزکار «${name}» خارج شدید`,
  },
  delete: {
    heading: (name) => `میزکار «${name}» برای همیشه حذف می‌شود!`,
    description:
      "با حذف این میزکار، تمام اطلاعات آن پاک می‌شود و همه‌ی کاربران عضو، دسترسی خود را به آن از دست می‌دهند. این عملیات قابل بازگشت نیست.",
    confirm: "حذف میزکار",
    success: (name) => `میزکار «${name}» حذف شد`,
  },
};

const LeaveWorkspaceConfirm = ({
  workspace,
  mode = "leave",
  onClose,
}: LeaveWorkspaceConfirmProps) => {
  const syncActiveWorkspace = useSyncActiveWorkspace();
  const copy = COPY[mode];

  const isDelete = mode === "delete";

  const exit = useApiMutation({
    url: isDelete
      ? SendApi.deleteWorkspace(workspace.id)
      : SendApi.leaveWorkspace(workspace.id),
    method: isDelete ? "DELETE" : "POST",
    successMessage: copy.success(workspace.name),
    onSuccess: () => {
      onClose();
      void syncActiveWorkspace();
    },
  });

  return (
    <div className="gap-24x flex flex-col items-center text-center">
      <span className="bg-surface-errorSubtle border-border-error text-font-error rounded-10r p-8x flex items-center justify-center border">
        <IconDangerTriangle width={32} height={32} />
      </span>

      <div className="gap-12x flex w-full flex-col">
        <h5 className="heading-b5 text-font-default">
          {copy.heading(workspace.name)}
        </h5>
        <p className="body-base text-font-default">{copy.description}</p>
        <p className="body-base text-font-error">
          از انجام این عملیات اطمینان حاصل کنید
        </p>
      </div>

      <div className="border-border-subtle pt-16x gap-12x flex w-full flex-col border-t border-dashed sm:flex-row">
        <Button color="ghost" className="w-full" onPress={onClose}>
          لغو و بازگشت
        </Button>
        <Button
          color="error"
          className="w-full"
          isPending={exit.isPending}
          onPress={() => exit.mutate(undefined)}
        >
          {copy.confirm}
        </Button>
      </div>
    </div>
  );
};

export default LeaveWorkspaceConfirm;

export function openLeaveWorkspaceConfirm(workspace: WorkspaceRef) {
  openChildLayerAction({
    id: `workspace-leave-${workspace.id}`,
    mobilePresentation: "modal",
    title: "ترک میزکار",
    render: ({ close }) => (
      <LeaveWorkspaceConfirm
        workspace={workspace}
        mode="leave"
        onClose={close}
      />
    ),
  });
}

export function openDeleteWorkspaceConfirm(workspace: WorkspaceRef) {
  openChildLayerAction({
    id: `workspace-delete-${workspace.id}`,
    mobilePresentation: "modal",
    title: "حذف میزکار",
    render: ({ close }) => (
      <LeaveWorkspaceConfirm
        workspace={workspace}
        mode="delete"
        onClose={close}
      />
    ),
  });
}
