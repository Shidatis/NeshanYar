"use client";

import { useQueryClient } from "@tanstack/react-query";
import { IconAdd, IconClose, IconInfoCircle } from "icons";
import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  Button as AriaButton,
  Tag,
  TagGroup,
  TagList,
} from "react-aria-components";
import Button from "st/components/Button";
import {
  ChildLayerPanel,
  openChildLayerAction,
} from "st/components/DashboardChildLayer";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextInput from "st/components/Form/TextInput";
import { GetApi, SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { useApiMutation } from "st/hooks/useApi";
import { useToast } from "st/hooks/useToast";
import { api } from "st/lib/api";
import {
  useWorkspaceMembers,
  useWorkspaces,
  workspaceMembershipKeys,
} from "./useWorkspaceApi";
import { openUserManagement } from "./UserManagement";
import {
  canManageWorkspaceMembers,
  getRoleLabel,
  INVITATION_STATUS_META,
  type CreateWorkspacePayload,
  type WorkspaceInvitePayload,
  type WorkspaceRef,
} from "./workspace.types";
import { openWorkspaceUserForm } from "./WorkspaceUserForm";

type FormValues = {
  name: string;
};

type UserChip = { id: string; label: string; onRemove?: () => void };

const UserTags = ({ chips }: { chips: UserChip[] }) => (
  <TagGroup
    aria-label="کاربران"
    onRemove={(keys) =>
      chips
        .filter((chip) => keys.has(chip.id))
        .forEach((chip) => chip.onRemove?.())
    }
  >
    <TagList className="gap-8x flex flex-wrap">
      {chips.map((chip) => (
        <Tag
          key={chip.id}
          id={chip.id}
          textValue={chip.label}
          className="bg-surface-brandSubtle border-border-brandSubtle text-font-brand gap-6x py-6x ps-12x pe-8x body-base focus-visible:ring-border-brand rounded-8r flex max-w-full cursor-default items-center border outline-none focus-visible:ring-2"
        >
          <span className="truncate" title={chip.label}>
            {chip.label}
          </span>
          {chip.onRemove && (
            <AriaButton
              slot="remove"
              aria-label={`حذف ${chip.label}`}
              className="text-font-brand hover:bg-surface-brandMuted p-2x flex shrink-0 cursor-pointer items-center justify-center rounded-full outline-none"
            >
              <IconClose />
            </AriaButton>
          )}
        </Tag>
      ))}
    </TagList>
  </TagGroup>
);

type UsersSectionProps = {
  chips: UserChip[];
  onAddUser: () => void;
  onManageUsers?: () => void;
};

const UsersSection = ({
  chips,
  onAddUser,
  onManageUsers,
}: UsersSectionProps) => (
  <div className="gap-8x flex flex-col">
    <div className="gap-8x flex items-center justify-between">
      <p className="body-base text-font-default">کاربران</p>
      {onManageUsers ? (
        <Button
          color="ghost"
          variant="outlined"
          size="md"
          onPress={onManageUsers}
        >
          مدیریت کاربران
        </Button>
      ) : null}
    </div>

    {chips.length === 0 ? (
      <p className="bg-surface-default border-border-subtle rounded-8r p-12x body-base text-font-neutral border border-dashed text-center">
        هنوز هیچ کاربری اضافه نشده است. از دکمه افزودن کاربر اقدام کنید.
      </p>
    ) : (
      <UserTags chips={chips} />
    )}

    <Button
      color="secondary"
      className="w-full"
      iconLeft={<IconAdd />}
      onPress={onAddUser}
    >
      افزودن کاربر
    </Button>
  </div>
);

type WorkspaceFormProps = {
  mode: "create" | "edit";
  /** Required in edit mode. */
  workspace?: WorkspaceRef;
  onClose: () => void;
  onCloseAll: () => void;
};

// ------------------------------------------------------------------
// Create
// ------------------------------------------------------------------

const CreateWorkspaceForm = ({
  onClose,
  onCloseAll,
}: Omit<WorkspaceFormProps, "mode" | "workspace">) => {
  const [invites, setInvites] = useState<WorkspaceInvitePayload[]>([]);

  const methods = useForm<FormValues>({
    defaultValues: { name: "" },
  });

  const create = useApiMutation<unknown, CreateWorkspacePayload>({
    url: SendApi.createWorkspace,
    method: "POST",
    successMessage: "میزکار با موفقیت ایجاد شد",
    invalidateQueries: [GetApi.workspaces.key],
    onSuccess: () => onClose(),
  });

  const removeInvite = (phone: string) =>
    setInvites((prev) => prev.filter((invite) => invite.phone !== phone));

  const openAddUser = () =>
    openWorkspaceUserForm({
      mode: "add",
      draft: {
        workspaceName: methods.getValues("name"),
        onSubmit: (invite) =>
          setInvites((prev) => [
            ...prev.filter((item) => item.phone !== invite.phone),
            invite,
          ]),
      },
    });

  const handleSubmit = (values: FormValues) => {
    create.mutate({
      name: values.name.trim(),
      invites: invites.map(({ phone, role }) => ({ phone, role })),
    });
  };

  return (
    <RForm methods={methods} onSubmit={handleSubmit}>
      <ChildLayerPanel
        variant="action"
        title="افزودن میزکار"
        subtitle="میزکار جدید خود را وارد کنید و کاربران را انتخاب کنید"
        onDismiss={onCloseAll}
        footer={
          <>
            <Button
              type="submit"
              className="w-full"
              isPending={create.isPending}
            >
              افزودن میزکار
            </Button>
            <Button color="ghost" className="w-full" onPress={onClose}>
              لغو و بازگشت
            </Button>
          </>
        }
      >
        <div className="gap-16x flex flex-col">
          <RField
            name="name"
            label="عنوان میزکار"
            placeholder="مثال: شرکت آریا"
            Component={TextInput}
            validate={validators.required}
          />
          <UsersSection
            chips={invites.map((invite) => ({
              id: invite.phone,
              label: `${invite.phone} (${getRoleLabel(invite.role)})`,
              onRemove: () => removeInvite(invite.phone),
            }))}
            onAddUser={openAddUser}
          />
        </div>
      </ChildLayerPanel>
    </RForm>
  );
};

// ------------------------------------------------------------------
// Edit
// ------------------------------------------------------------------

const EditWorkspaceForm = ({
  workspace,
  onClose,
  onCloseAll,
}: Omit<WorkspaceFormProps, "mode"> & { workspace: WorkspaceRef }) => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const { workspaces, isSuccess: workspacesReady } = useWorkspaces();
  const listedWorkspace = workspaces.find(
    (item) => String(item.id) === String(workspace.id),
  );
  const canManageMembers =
    workspacesReady && canManageWorkspaceMembers(listedWorkspace);
  const { members } = useWorkspaceMembers(workspace.id, {
    enabled: canManageMembers,
  });
  const [removedIds, setRemovedIds] = useState<Set<string>>(new Set());

  const methods = useForm<FormValues>({
    defaultValues: { name: workspace.name },
  });

  const visibleMembers = members.filter((member) =>
    member.userId
      ? !removedIds.has(member.userId)
      : member.status === "pending",
  );

  const invalidate = () =>
    workspaceMembershipKeys(workspace.id).forEach((key) =>
      queryClient.invalidateQueries({ queryKey: key }),
    );

  const save = useApiMutation<unknown, { name: string }>({
    url: SendApi.editWorkspace(workspace.id),
    method: "PATCH",
    hasSuccessToast: false,
    onSuccess: async () => {
      const followUps = Array.from(removedIds).map((userId) =>
        api(SendApi.removeWorkspaceMember(workspace.id, userId), {
          method: "DELETE",
        }),
      );

      const results = await Promise.allSettled(followUps);
      const failed = results.filter((result) => result.status === "rejected");
      invalidate();

      if (failed.length > 0) {
        showToast({
          type: "error",
          content: "نام میزکار ذخیره شد اما برخی تغییرات کاربران اعمال نشد",
          hasClose: true,
          duration: 3000,
        });
        return;
      }

      showToast({
        type: "success",
        content: "تغییرات با موفقیت ذخیره شد",
        hasClose: true,
        duration: 2000,
      });
      onClose();
    },
  });

  const handleSubmit = (values: FormValues) => {
    save.mutate({ name: values.name.trim() });
  };

  const removeMember = (userId: string) =>
    setRemovedIds((prev) => new Set(prev).add(userId));

  return (
    <RForm methods={methods} onSubmit={handleSubmit}>
      <ChildLayerPanel
        variant="action"
        title="تنظیمات"
        subtitle={`میزکار ( ${workspace.name} )`}
        onDismiss={onCloseAll}
        footer={
          <>
            <Button color="ghost" className="w-full" onPress={onClose}>
              لغو و بازگشت
            </Button>
            <Button type="submit" className="w-full" isPending={save.isPending}>
              ذخیره تغییرات
            </Button>
          </>
        }
      >
        <div className="gap-16x flex flex-col">
          <RField
            name="name"
            label="عنوان میزکار"
            placeholder="مثال: شرکت آریا"
            Component={TextInput}
            validate={validators.required}
          />
          <div className="bg-surface-accentSubtle text-font-accent rounded-8r p-8x gap-8x flex ">
            <IconInfoCircle
              className="hidden shrink-0 md:block"
              width={20}
              height={20}
            />
            <p className="heading-6 ">
              افزودن کاربر جدید، اطلاعات و دستورالعمل‌های او به‌صورت خودکار
              ذخیره می‌شوند. دکمه «ذخیره تغییرات» فقط برای ثبت تغییرات نام
              میزکار یا حذف کاربر است.
            </p>
          </div>
          {canManageMembers ? (
            <UsersSection
              chips={visibleMembers.map(({ id, name, phone, userId }) => ({
                id,
                label: userId
                  ? name || phone
                  : `${name || phone} (${INVITATION_STATUS_META.pending.label})`,
                onRemove: userId ? () => removeMember(userId) : undefined,
              }))}
              onManageUsers={() => openUserManagement(workspace)}
              onAddUser={() =>
                openWorkspaceUserForm({
                  mode: "add",
                  workspaceId: workspace.id,
                  lockWorkspace: true,
                })
              }
            />
          ) : null}
        </div>
      </ChildLayerPanel>
    </RForm>
  );
};

/** Create / edit workspace — mobile DownSheet, desktop pushed panel. */
const WorkspaceForm = ({
  mode,
  workspace,
  onClose,
  onCloseAll,
}: WorkspaceFormProps) => {
  if (mode === "edit" && workspace) {
    return (
      <EditWorkspaceForm
        workspace={workspace}
        onClose={onClose}
        onCloseAll={onCloseAll}
      />
    );
  }
  return <CreateWorkspaceForm onClose={onClose} onCloseAll={onCloseAll} />;
};

export default WorkspaceForm;

export function openWorkspaceForm(
  props: Omit<WorkspaceFormProps, "onClose" | "onCloseAll">,
) {
  const isEdit = props.mode === "edit" && props.workspace;
  openChildLayerAction({
    id: isEdit
      ? `workspace-form-${props.workspace!.id}`
      : "workspace-form-create",
    title: isEdit ? "تنظیمات میزکار" : "افزودن میزکار",
    render: ({ close, closeAll }) => (
      <WorkspaceForm {...props} onClose={close} onCloseAll={closeAll} />
    ),
  });
}
