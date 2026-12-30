"use client";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import type {
  AdminGrantSubscriptionBody,
  AdminSubscriptionPlanOption,
  AdminSubscriptionWorkspaceOption,
  GrantSubscriptionPayload,
} from "@/modules/admin/users/adminSubscriptions.types";
import { useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";
import Combobox, {
  type ComboOption,
} from "st/components/Form/Combobox/Combobox";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import ComboboxData from "st/components/Form/ComboboxData";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextInput from "st/components/Form/TextInput";
import { ResponsiveModal } from "st/components/Modal";
import { GetApi, SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";

type FormValues = {
  workspace: ComboOption | null;
  planCode: string | null;
  months: string;
  day: string;
};

const DEFAULT_VALUES: FormValues = {
  workspace: null,
  planCode: "professional",
  months: "",
  day: "",
};

const integerInRange = (min: number, max: number, fieldLabel: string) => {
  return (value: unknown) => {
    if (value == null || value === "") return;
    const amount = Number(value);
    if (!Number.isInteger(amount) || amount < min || amount > max) {
      return `${fieldLabel} باید عددی بین ${min} تا ${max} باشد`;
    }
  };
};

const workspaceLabel = (workspace: AdminSubscriptionWorkspaceOption) =>
  workspace.ownerFullName?.trim()
    ? `${workspace.name} — ${workspace.ownerFullName}`
    : workspace.name;

type Props = {
  ref: ModalRefType;
};

const GrantSubscriptionModal = ({ ref }: Props) => {
  const methods = useForm<FormValues>({ defaultValues: DEFAULT_VALUES });

  const { isOpen, close, payload } =
    useModalController<GrantSubscriptionPayload>({
      ref,
      onOpen: (nextPayload) => {
        methods.reset({
          ...DEFAULT_VALUES,
          workspace: nextPayload?.workspaceId
            ? {
                id: nextPayload.workspaceId,
                label:
                  nextPayload.workspaceName?.trim() || nextPayload.workspaceId,
              }
            : null,
        });
      },
      onClose: () => methods.reset(DEFAULT_VALUES),
    });

  const { data: filtersData } = useApiQuery<{
    data?: { plans?: AdminSubscriptionPlanOption[] };
  }>({
    url: GetApi.adminSubscriptionsFilters.url,
    queryKey: GetApi.adminSubscriptionsFilters.key,
    queryOptions: { enabled: isOpen },
  });

  const planItems = useMemo(
    () =>
      (filtersData?.data?.plans ?? []).map((plan) => ({
        id: plan.code,
        label: plan.title,
      })),
    [filtersData?.data?.plans],
  );

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
  };

  const planCode = useWatch({ control: methods.control, name: "planCode" });
  const isFreePlan = planCode === "free";

  const { mutate: grantSubscription, isPending } = useApiMutation<
    unknown,
    AdminGrantSubscriptionBody
  >({
    url: SendApi.adminSubscriptionGrant,
    method: "POST",
    successMessage: "اشتراک با موفقیت اعطا شد",
    invalidateQueries: [
      GetApi.adminSubscriptions.key,
      GetApi.adminSubscriptionWorkspaces.key,
      GetApi.adminUsers.key,
    ],
    onSuccess: () => {
      close();
    },
  });

  const handleSubmit = (values: FormValues) => {
    const workspaceId =
      values.workspace?.id != null ? String(values.workspace.id) : "";
    if (!workspaceId) return;

    const body: AdminGrantSubscriptionBody = {
      workspaceId,
      planCode: values.planCode ?? "professional",
    };

    if (body.planCode !== "free") {
      if (values.months !== "") {
        body.months = Number(values.months);
      }
      if (values.day !== "") {
        body.day = Number(values.day);
      }
    }

    grantSubscription(body);
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalClassName="max-w-[600px]"
      modalName="اعطای اشتراک"
    >
      <RForm
        methods={methods}
        onSubmit={handleSubmit}
        className="gap-24x flex flex-col"
      >
        <ModalHeader
          title="اعطای اشتراک"
          description="میزکار با اشتراک منقضی یا سررسید را انتخاب کنید و اشتراک را برای آن ثبت کنید."
          onOpenChange={handleOpenChange}
        />

        <div className="gap-16x flex flex-col">
          <ComboboxData
            url={GetApi.adminSubscriptionWorkspaces.url}
            queryKey={GetApi.adminSubscriptionWorkspaces.key}
            datakey="data.items"
            totalItemsKey="data.total"
            hasPagination
            fetchFirst={isOpen}
            params={{
              planScope: "all",
              bucket: payload?.bucket ?? "expired",
            }}
            transformData={(items: AdminSubscriptionWorkspaceOption[]) =>
              (items ?? []).map((workspace) => ({
                id: workspace.id,
                label: workspaceLabel(workspace),
              }))
            }
          >
            <RField
              name="workspace"
              label="میزکار مورد نظر را انتخاب کنید"
              Component={Combobox}
              placeholder="انتخاب میزکار"
              canSearch
              portal
              hasClear={false}
              validate={validators.required}
            />
          </ComboboxData>

          <RField
            name="planCode"
            label="اشتراک مورد نظر را انتخاب کنید"
            Component={ComboboxById}
            items={planItems}
            placeholder="انتخاب اشتراک"
            validate={validators.required}
            portal
            hasClear={false}
          />

          {!isFreePlan && (
            <div className="gap-16x grid grid-cols-1 sm:grid-cols-2">
              <RField
                name="months"
                label="تعداد ماه"
                placeholder="عددی بین 1 تا 36"
                Component={TextInput}
                number
                validate={integerInRange(1, 36, "تعداد ماه")}
              />
              <RField
                name="day"
                label="تعداد روز"
                placeholder="عددی بین 1 تا 30"
                Component={TextInput}
                number
                validate={integerInRange(1, 30, "تعداد روز")}
              />
            </div>
          )}
        </div>

        <ModalFooter
          onOpenChange={handleOpenChange}
          cancelButtonText="لغو و بازگشت"
          submitButtonText="اعطای اشتراک"
          isPending={isPending}
        />
      </RForm>
    </ResponsiveModal>
  );
};

export default GrantSubscriptionModal;
