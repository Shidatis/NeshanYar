"use client";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import { useForm } from "react-hook-form";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import { ResponsiveModal } from "st/components/Modal";
import { GetApi, SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";

export type ChangeUserRolePayload = {
  id: string;
  role?: string | null;
};

type RoleFormValues = {
  role: string | null;
};

const FALLBACK_ROLE_OPTIONS = [
  { id: "user", label: "کاربر" },
  { id: "seller", label: "فروشنده" },
];

type Props = {
  ref: ModalRefType;
};

const ChangeUserRoleModal = ({ ref }: Props) => {
  const methods = useForm<RoleFormValues>({
    defaultValues: { role: null },
  });

  const { isOpen, close, payload } = useModalController<ChangeUserRolePayload>({
    ref,
    onOpen: (nextPayload) => {
      methods.reset({ role: nextPayload?.role ?? null });
    },
    onClose: () => methods.reset({ role: null }),
  });

  const { data: filtersData } = useApiQuery<{
    data?: { roles?: { value: string; label: string }[] };
  }>({
    url: GetApi.adminUsersFilters.url,
    queryKey: GetApi.adminUsersFilters.key,
    queryOptions: { enabled: isOpen },
  });

  const roleOptionsFromApi = (filtersData?.data?.roles ?? [])
    .filter((item) => item.value === "user" || item.value === "seller")
    .map((item) => ({
      id: item.value,
      label: item.label,
    }));
  const roleOptions =
    roleOptionsFromApi.length > 0 ? roleOptionsFromApi : FALLBACK_ROLE_OPTIONS;

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
  };

  const { mutate: updateRole, isPending } = useApiMutation<
    unknown,
    { role: string }
  >({
    url: payload?.id ? SendApi.adminUserRole(payload.id) : "",
    method: "PATCH",
    successMessage: "نقش کاربر با موفقیت تغییر کرد",
    invalidateQueries: payload?.id
      ? [GetApi.adminUsers.key, GetApi.adminUserDetail.key(payload.id)]
      : [GetApi.adminUsers.key],
    onSuccess: () => {
      close();
    },
  });

  const handleSubmit = (values: RoleFormValues) => {
    if (!values.role || !payload?.id || values.role === payload.role) return;
    updateRole({ role: values.role });
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalClassName="max-w-[600px]"
      modalName="تغییر نقش کاربر"
    >
      <RForm
        methods={methods}
        onSubmit={handleSubmit}
        className="gap-24x flex flex-col"
      >
        <ModalHeader
          title="تغییر نقش"
          description="نقش حساب کاربر را بین کاربر و فروشنده تغییر دهید."
          onOpenChange={handleOpenChange}
        />
        <RField
          name="role"
          label="نقش"
          Component={ComboboxById}
          items={roleOptions}
          placeholder="انتخاب نقش"
          hasClear={false}
          portal
          validate={validators.required}
        />
        <ModalFooter
          onOpenChange={handleOpenChange}
          cancelButtonText="لغو و بازگشت"
          submitButtonText="ذخیره نقش"
          isPending={isPending}
        />
      </RForm>
    </ResponsiveModal>
  );
};

export default ChangeUserRoleModal;
