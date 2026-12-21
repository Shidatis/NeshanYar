"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import type { Key } from "react-aria-components";
import Button from "st/components/Button";
import {
  ChildLayerPanel,
  openChildLayerAction,
} from "st/components/DashboardChildLayer";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextInput from "st/components/Form/TextInput";
import { SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { useApiMutation } from "st/hooks/useApi";
import { useUserStore, type WorkspaceRole } from "st/store/user";
import { multiplyValidator } from "st/utils/utils";
import { useWorkspaces, workspaceMembershipKeys } from "./useWorkspaceApi";
import {
  canManageWorkspaceMembers,
  WORKSPACE_ROLE_OPTIONS,
  type WorkspaceInvitePayload,
  type WorkspaceMemberRow,
} from "./workspace.types";

type FormValues = {
  role: Key | null;
  phone: string;
  workspaceId: Key | null;
};

export type WorkspaceUserFormProps = {
  mode: "add" | "edit";
  /** Preset workspace. */
  workspaceId?: string;
  /** Disable the workspace field (opened from a workspace's settings / user management). */
  lockWorkspace?: boolean;
  /** Edit mode: the member being edited. */
  member?: WorkspaceMemberRow;
  /**
   * Create-workspace flow: the workspace doesn't exist yet, so the invite is
   * returned to the caller instead of being sent to the API.
   */
  draft?: {
    workspaceName: string;
    onSubmit: (invite: WorkspaceInvitePayload) => void;
  };
  onClose: () => void;
  onCloseAll: () => void;
};

/** Add / edit user — mobile DownSheet, desktop pushed panel. */
const WorkspaceUserForm = ({
  mode,
  workspaceId,
  lockWorkspace = false,
  member,
  draft,
  onClose,
  onCloseAll,
}: WorkspaceUserFormProps) => {
  const queryClient = useQueryClient();
  const activeWorkspaceId = useUserStore((s) => s.user?.activeWorkspace?.id);
  const isEdit = mode === "edit";

  const { workspaces } = useWorkspaces();
  const manageableWorkspaces = useMemo(
    () => workspaces.filter(canManageWorkspaceMembers),
    [workspaces],
  );
  const workspaceOptions = useMemo(
    () =>
      manageableWorkspaces.map((ws) => ({
        id: String(ws.id),
        label: ws.name,
      })),
    [manageableWorkspaces],
  );
  const preferredWorkspaceId = (() => {
    const preset = workspaceId ?? activeWorkspaceId;
    if (
      preset &&
      manageableWorkspaces.some((ws) => String(ws.id) === String(preset))
    ) {
      return String(preset);
    }
    return manageableWorkspaces[0] ? String(manageableWorkspaces[0].id) : null;
  })();

  const methods = useForm<FormValues>({
    defaultValues: {
      role: member?.role ?? null,
      phone: member?.phone ?? "",
      workspaceId: preferredWorkspaceId,
    },
  });

  useEffect(() => {
    if (methods.getValues("workspaceId") != null) return;
    if (preferredWorkspaceId == null) return;
    methods.setValue("workspaceId", preferredWorkspaceId);
  }, [methods, preferredWorkspaceId]);

  const invalidateMembership = (id: string) =>
    workspaceMembershipKeys(id).forEach((key) =>
      queryClient.invalidateQueries({ queryKey: key }),
    );

  const invite = useApiMutation<unknown, WorkspaceInvitePayload>({
    url: "",
    method: "POST",
    successMessage: "دعوت‌نامه با موفقیت ارسال شد",
    onSuccess: () => {
      const id = methods.getValues("workspaceId");
      if (id != null) invalidateMembership(String(id));
      onClose();
    },
  });

  const update = useApiMutation<unknown, { role: WorkspaceRole }>({
    url: "",
    method: "PATCH",
    successMessage: "تغییرات با موفقیت ذخیره شد",
    onSuccess: () => {
      if (workspaceId) invalidateMembership(workspaceId);
      onClose();
    },
  });

  const handleSubmit = (values: FormValues) => {
    const role = values.role as WorkspaceRole;
    const phone = values.phone?.trim();

    if (draft) {
      draft.onSubmit({ phone, role });
      onClose();
      return;
    }

    if (isEdit) {
      if (!workspaceId || !member?.userId) return;
      update.mutate(
        { role },
        SendApi.updateWorkspaceMember(workspaceId, member.userId),
      );
      return;
    }

    if (values.workspaceId == null) return;
    const canInviteToWorkspace = manageableWorkspaces.some(
      (ws) => String(ws.id) === String(values.workspaceId),
    );
    if (!canInviteToWorkspace) return;
    invite.mutate(
      { phone, role },
      SendApi.workSpaceInvitation(String(values.workspaceId)),
    );
  };

  const isPending = invite.isPending || update.isPending;

  return (
    <RForm methods={methods} onSubmit={handleSubmit}>
      <ChildLayerPanel
        variant="action"
        title={isEdit ? "ویرایش کاربر" : "افزودن کاربر"}
        subtitle="کاربر موردنظر را انتخاب کنید و سطح دسترسی او را مشخص کنید. پس از افزودن، کاربر به این میزکار دسترسی خواهد داشت."
        onDismiss={onCloseAll}
        footer={
          <>
            <Button color="ghost" className="w-full" onPress={onClose}>
              لغو و بازگشت
            </Button>
            <Button type="submit" className="w-full" isPending={isPending}>
              {isEdit ? "ذخیره تغییرات" : "افزودن کاربر"}
            </Button>
          </>
        }
      >
        <div className="gap-16x flex flex-col">
          <RField
            name="role"
            label="سطح دسترسی"
            placeholder="سطح دسترسی را انتخاب کنید"
            Component={ComboboxById}
            items={WORKSPACE_ROLE_OPTIONS}
            hasClear={false}
            validate={validators.required}
            portal
          />
          <RField
            name="phone"
            label="شماره تماس"
            placeholder="شماره تماس کاربر را وارد کنید"
            Component={TextInput}
            number
            hasSeparator={false}
            maxLength={11}
            isDisabled={isEdit}
            validate={multiplyValidator([
              validators.required,
              validators.mobileNumber,
            ])}
          />
          {draft ? (
            <TextInput
              label="میزکار"
              value={draft.workspaceName || "میزکار جدید"}
              onChange={() => undefined}
              isDisabled
            />
          ) : (
            <RField
              name="workspaceId"
              label="میزکار"
              placeholder="میزکار را انتخاب کنید"
              Component={ComboboxById}
              items={workspaceOptions}
              hasClear={false}
              isDisabled={lockWorkspace || isEdit}
              validate={validators.required}
              portal
            />
          )}
        </div>
      </ChildLayerPanel>
    </RForm>
  );
};

export default WorkspaceUserForm;

/** Opens the add/edit user form (mobile DownSheet / desktop pushed panel). */
export function openWorkspaceUserForm(
  props: Omit<WorkspaceUserFormProps, "onClose" | "onCloseAll">,
) {
  openChildLayerAction({
    id: "workspace-user-form",
    title: props.mode === "edit" ? "ویرایش کاربر" : "افزودن کاربر",
    render: ({ close, closeAll }) => (
      <WorkspaceUserForm {...props} onClose={close} onCloseAll={closeAll} />
    ),
  });
}
