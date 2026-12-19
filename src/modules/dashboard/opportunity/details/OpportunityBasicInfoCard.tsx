"use client";

import dynamic from "next/dynamic";
import DetailCard, {
  type DetailField,
} from "@/modules/dashboard/components/DetailCard";
import type { SalesOpDetail } from "@/modules/dashboard/opportunity/opportunity.types";
import { useEditSalesOp } from "@/modules/dashboard/opportunity/useSalesOpportunities";
import { useFormSettings } from "@/modules/dashboard/settings/form-settings/useFormSettings";
import { IconBillList, IconChatLine, IconPen, IconPhone, IconUserPlus } from "icons";
import { useState } from "react";
import { useForm } from "react-hook-form";
import Button from "st/components/Button";
import Combobox, {
  type ComboOption,
} from "st/components/Form/Combobox/Combobox";
import ComboboxData from "st/components/Form/ComboboxData";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextInput from "st/components/Form/TextInput";
import LoadingSpinner from "st/components/LoadingSpinner";
import { GetApi } from "st/constants/api";
import { useModalRef } from "st/hooks/ModalRef";
import { useUserStore } from "st/store/user";
import { formatNumber } from "st/utils/parser";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";
import { useNotifyPlanLock } from "@/modules/dashboard/subscription/planLockNotice";

const AddCustomerModal = dynamic(
  () => import("@/components/modals/AddCustomerModal"),
  {
    ssr: false,
  },
);

type OpportunityBasicInfo = {
  title: string;
  customerId: string;
  approximateValueToman: string;
  ownerUserId: string;
};

type OpportunityEditForm = {
  title: string;
  approximateValueToman: string;
  owner: ComboOption | null;
  customer: ComboOption | null;
  customerType: string;
  phone: string;
};

const textOf = (value: unknown) =>
  typeof value === "string" && value.trim() ? value.trim() : "";

const toViewInfo = (opportunity: SalesOpDetail): OpportunityBasicInfo => {
  const managerName = textOf(opportunity.ownerName);
  const managerRole = textOf(opportunity.ownerRole);
  const value =
    opportunity.approximateValueToman != null
      ? `${formatNumber(opportunity.approximateValueToman)} تومان`
      : "—";

  return {
    title: textOf(opportunity.title) || "—",
    customerId: textOf(opportunity.customerName) || "—",
    approximateValueToman: value,
    ownerUserId: managerRole
      ? `${managerName || "—"} (${managerRole})`
      : managerName || "—",
  };
};

const toEditForm = (opportunity: SalesOpDetail): OpportunityEditForm => ({
  title: textOf(opportunity.title),
  approximateValueToman:
    opportunity.approximateValueToman != null
      ? String(opportunity.approximateValueToman)
      : "",
  customer: opportunity.customerId
    ? { id: opportunity.customerId, label: opportunity.customerName }
    : null,
  customerType: textOf(opportunity.customerType),
  phone: textOf(opportunity.customerPhone),
  owner: opportunity.ownerUserId
    ? {
        id: opportunity.ownerUserId,
        label: textOf(opportunity.ownerName) || opportunity.ownerUserId,
      }
    : null,
});

type Props = {
  opportunity: SalesOpDetail;
};

const OpportunityBasicInfoCard = ({ opportunity }: Props) => {
  const { canOperate } = usePlanAccess();
  const canWriteCrm = canOperate("crm");
  const notifyPlanLock = useNotifyPlanLock();
  const viewInfo = toViewInfo(opportunity);
  const [isEditing, setIsEditing] = useState(false);
  const addCustomerRef = useModalRef();
  const workspaceId = useUserStore((s) => s.user?.activeWorkspace?.id);
  const settings = useFormSettings("sales_opportunity");
  const methods = useForm<OpportunityEditForm>({
    defaultValues: toEditForm(opportunity),
  });

  const { mutate: updateOpportunity, isPending } = useEditSalesOp(
    opportunity.id,
    { onSuccess: () => setIsEditing(false) },
  );

  const phone = textOf(opportunity.customerPhone);

  const ownerFallbackItems: ComboOption[] = opportunity.ownerUserId
    ? [
        {
          id: opportunity.ownerUserId,
          label: textOf(opportunity.ownerName) || opportunity.ownerUserId,
        },
      ]
    : [];

  const fieldBuilders: Record<
    string,
    (label: string) => DetailField<OpportunityBasicInfo> | null
  > = {
    title: (label) => ({
      field: "title",
      label,
      renderField: () => (
        <RField
          name="title"
          label={label}
          Component={TextInput}
          validate={settings.validateOf("title", true)}
          size="sm"
        />
      ),
    }),
    customerId: (label) => ({
      field: "customerId",
      label,
      renderField: () => (
        <ComboboxData
          url={GetApi.customers.url}
          queryKey={GetApi.customers.key}
          datakey="data.items"
          label="fullName"
          hasPagination
          searchKey="name"
        >
          <RField
            name="customer"
            label={label}
            Component={Combobox}
            canSearch
            validate={settings.validateOf("customerId", false)}
            emptyAction={{
              title: "مشتری پیدا نشد!",
              description: "برای افزودن مشتری، روی دکمه + کلیک کنید.",
              icon: <IconUserPlus width={16} height={16} />,
              tooltip: "افزودن مشتری",
              onAction: () => addCustomerRef.current.open(),
            }}
            onChange={(value) => {
              methods.setValue(
                "customerType",
                typeof value?.type === "string" ? value.type : "",
              );
              methods.setValue(
                "phone",
                typeof value?.primaryPhone === "string" ? value.primaryPhone : "",
              );
            }}
            size="sm"
          />
        </ComboboxData>
      ),
    }),
    approximateValueToman: (label) => ({
      field: "approximateValueToman",
      label,
      renderField: () => (
        <RField
          name="approximateValueToman"
          label={label}
          Component={TextInput}
          number
          hasSeparator
          Left={<p className="body-base text-font-neutral">تومان</p>}
          validate={settings.validateOf("approximateValueToman", false)}
          size="sm"
        />
      ),
    }),
    ownerUserId: (label) => ({
      field: "ownerUserId",
      label,
      renderField: () =>
        workspaceId ? (
          <ComboboxData
            url={GetApi.workspaceMembers.url(workspaceId)}
            queryKey={GetApi.workspaceMembers.key(workspaceId)}
            datakey="data"
            id="userId"
            label="fullName"
            params={{
              joined: true,
            }}
          >
            <RField
              name="owner"
              label={label}
              Component={Combobox}
              canSearch
              portal
              hasClear={false}
              validate={settings.validateOf("ownerUserId", true)}
              size="sm"
            />
          </ComboboxData>
        ) : (
          <RField
            name="owner"
            label={label}
            Component={Combobox}
            items={ownerFallbackItems}
            hasClear={false}
            validate={settings.validateOf("ownerUserId", true)}
            size="sm"
          />
        ),
    }),
  };

  const fields = (() => {
    const built = settings.fields.flatMap((setting) => {
      if (!(setting.alwaysRequired || setting.visible)) return [];
      // description stays on OpportunityDescriptionCard
      if (setting.field === "description") return [];
      const build = fieldBuilders[setting.field];
      if (!build) return [];
      const field = build(setting.label || setting.field);
      return field ? [field] : [];
    });
    const compact = built.filter((field) => (field.cols ?? 1) === 1);
    const wide = built.filter((field) => (field.cols ?? 1) === 2);
    return [...compact, ...wide];
  })();

  const startEdit = () => {
    if (!canWriteCrm) {
      notifyPlanLock?.("crm");
      return;
    }
    methods.reset(toEditForm(opportunity));
    setIsEditing(true);
  };

  const cancelEdit = () => {
    methods.reset(toEditForm(opportunity));
    setIsEditing(false);
  };

  const handleSave = (data: OpportunityEditForm) => {
    if (!opportunity.id) return;
    const ownerUserId =
      data.owner?.id != null ? String(data.owner.id) : opportunity.ownerUserId;
    if (!ownerUserId) return;

    const approximateVisible = settings.isVisible("approximateValueToman", false);
    const approximateValueToman = approximateVisible
      ? Number(data.approximateValueToman) || null
      : opportunity.approximateValueToman;

    updateOpportunity({
      title: data.title.trim(),
      approximateValueToman,
      customerId: data.customer?.id ?? opportunity.customerId ?? null,
      ownerUserId,
      description: textOf(opportunity.description) || null,
      stage: textOf(opportunity.stage) || "awareness",
      customerPhone: textOf(data.phone) || textOf(opportunity.customerPhone) || null,
      customerType:
        textOf(data.customerType) || textOf(opportunity.customerType) || null,
    });
  };

  const handleCall = () => {
    if (!phone) return;
    window.location.href = "tel:" + phone;
  };

  const handleSms = () => {
    if (!phone) return;
    window.location.href = "sms:" + phone;
  };

  if (settings.isLoading) {
    return <LoadingSpinner fullPage={false} className="min-h-40 w-full" />;
  }

  return (
    <>
      <RForm methods={methods} onSubmit={handleSave} className="w-full">
        <div>
          <DetailCard
            title="مشخصات پایه"
            icon={<IconBillList />}
            data={viewInfo}
            fields={fields}
            isEditing={isEditing}
            className="h-fit"
            viewFooter={
              <div className="gap-8x flex w-full flex-wrap items-center justify-between">
                <Button
                  type="button"
                  variant="outlined"
                  color="ghost"
                  iconLeft={<IconPen />}
                  onPress={startEdit}
                  planLocked={!canWriteCrm} planFeature="crm"
                >
                  ویرایش اطلاعات فرصت فروش
                </Button>
                <div className="gap-8x flex lg:hidden">
                  <Button
                    type="button"
                    color="ghost"
                    iconLeft={<IconChatLine color="" />}
                    onPress={handleSms}
                    isDisabled={!phone}
                  >
                    ارسال پیامک
                  </Button>
                  <Button
                    type="button"
                    color="ghost"
                    iconLeft={<IconPhone color="" />}
                    onPress={handleCall}
                    isDisabled={!phone}
                  >
                    تماس با مشتری
                  </Button>
                </div>
              </div>
            }
            editFooter={
              <div className="gap-8x flex flex-wrap items-center justify-between">
                <Button type="button" color="ghost" onPress={cancelEdit}>
                  لغو ویرایش
                </Button>
                <Button
                  type="submit"
                  isPending={isPending}
                  isDisabled={!opportunity.id}
                >
                  ذخیره تغییرات
                </Button>
              </div>
            }
          />
        </div>
      </RForm>
      <AddCustomerModal
        ref={addCustomerRef}
        onCreated={(customer) => {
          methods.setValue("customer", customer, {
            shouldDirty: true,
            shouldValidate: true,
          });
          methods.setValue("customerType", customer.type, {
            shouldDirty: true,
          });
          methods.setValue("phone", customer.primaryPhone, {
            shouldDirty: true,
          });
        }}
      />
    </>
  );
};

export default OpportunityBasicInfoCard;
