"use client";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import FileInput from "st/components/Form/FileUpload/FileInput";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import { ResponsiveModal } from "st/components/Modal";
import { GetApi, SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";

export type SubscriptionRenewPayload = {
  id: string;
};
type Workspace = {
  id: string;
  name: string;
  role: "manager" | "salesperson" | "producer" | "accountant";
  memberCount: number;
  isOwner: boolean;
};
type FormValues = {
  planCode: string | null;
  receiptUrl: string | null;
  workspaceId: string | null;
  months: number | null;
};

const DEFAULT_VALUES: FormValues = {
  planCode: null,
  receiptUrl: null,
  workspaceId: null,
  months: null,
};
const months = [
  { id: 1, label: "1 ماهه" },
  { id: 3, label: "3 ماهه" },
  { id: 6, label: "6 ماهه" },
  { id: 9, label: "9 ماهه" },
  { id: 12, label: "12 ماهه" },
];

type AdminUserPlanOption = {
  code: string;
  title: string;
  purchasable?: boolean;
};

type Props = {
  ref: ModalRefType;
};

const SubscriptionRenew = ({ ref }: Props) => {
  const methods = useForm<FormValues>({ defaultValues: DEFAULT_VALUES });

  const { isOpen, close, payload } =
    useModalController<SubscriptionRenewPayload>({
      ref,
      onOpen: () => methods.reset(DEFAULT_VALUES),
      onClose: () => methods.reset(DEFAULT_VALUES),
    });

  const { data: filtersData } = useApiQuery<{
    data?: { plans?: AdminUserPlanOption[] };
  }>({
    url: GetApi.adminUsersFilters.url,
    queryKey: GetApi.adminUsersFilters.key,
    queryOptions: { enabled: isOpen },
  });
  const { data: userWorkspaces } = useApiQuery<{
    data?: { workspaces?: Workspace[] };
  }>({
    url: GetApi.adminUserWorkspaces.url(payload?.id),
    queryKey: GetApi.adminUserWorkspaces.key(payload?.id),
    queryOptions: { enabled: isOpen },
  });

  const planItems = useMemo(
    () =>
      (filtersData?.data?.plans ?? [])
        .filter((plan) => plan.purchasable !== false)
        .map((plan) => ({
          id: plan.code,
          label: plan.title,
        })),
    [filtersData?.data?.plans],
  );

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
  };

  // eslint-disable-next-line react-hooks/incompatible-library
  const selectedWorkspaceId = methods.watch("workspaceId");

  const { mutate: renewSubscription, isPending: isRenewingSub } =
    useApiMutation({
      url: SendApi.adminUserSubscriptionRenew(payload?.id, selectedWorkspaceId),
      method: "POST",
      invalidateQueries: [
        GetApi.adminUsers.key,
        ...(payload?.id
          ? [
              GetApi.adminUserDetail.key(payload.id),
              GetApi.adminUserWorkspaces.key(payload.id),
              ...(selectedWorkspaceId
                ? [
                    GetApi.adminUserWorkspaceDetail.key(
                      payload.id,
                      selectedWorkspaceId,
                    ),
                    GetApi.adminUserWorkspaceTransactions.key(
                      payload.id,
                      selectedWorkspaceId,
                    ),
                  ]
                : []),
            ]
          : []),
      ],
      onSuccess: () => {
        close();
      },
    });

  const handleSubmit = (values: FormValues) => {
    const formPayload = {
      planCode: values.planCode,
      receiptUrl: values.receiptUrl,
      months: values.months,
    };
    renewSubscription(formPayload);
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalClassName="max-w-[600px]"
      modalName="تمدید اشتراک"
    >
      <RForm
        methods={methods}
        onSubmit={handleSubmit}
        className="gap-24x flex flex-col"
      >
        <ModalHeader
          title="تمدید اشتراک"
          description="از این بخش می‌توانید اشتراک کاربر را تمدید کنید."
          onOpenChange={handleOpenChange}
        />

        <div className="gap-16x flex flex-col">
          <RField
            name="workspaceId"
            label="میزکار مورد نظر را انتخاب کنید"
            Component={ComboboxById}
            items={userWorkspaces?.data?.workspaces
              ?.filter((workspace) => workspace.isOwner)
              .map((workspace) => ({
                id: workspace.id,
                label: workspace.name,
              }))}
            placeholder="انتخاب میزکار"
            validate={validators.required}
            portal
            hasClear={false}
          />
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
          <RField
            name="months"
            label="مدت زمان تمدید"
            Component={ComboboxById}
            items={months}
            placeholder="انتخاب مدت زمان تمدید"
            validate={validators.required}
            portal
            hasClear={false}
          />
          <RField
            name="receiptUrl"
            label="تصویر رسید"
            Component={FileInput}
            buttonText="بارگذاری فایل"
            placeholder="فایل مورد نظر خود را بارگذاری کنید."
            restType="profile"
            slug="/upload/image"
            acceptedFileTypes={["image/png", "image/jpeg"]}
            dividerAxis="vertical"
            validate={validators.required}
          />
        </div>

        <ModalFooter
          onOpenChange={handleOpenChange}
          cancelButtonText="لغو و بازگشت"
          submitButtonText="تمدید اشتراک"
          isPending={isRenewingSub}
        />
      </RForm>
    </ResponsiveModal>
  );
};

export default SubscriptionRenew;
