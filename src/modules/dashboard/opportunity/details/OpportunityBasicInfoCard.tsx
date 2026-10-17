"use client";

import AddCustomerModal from "@/components/modals/AddCustomerModal";
import { PERSON_TYPE_ITEMS } from "@/constants/constants";
import DetailCard, {
  type DetailField,
} from "@/modules/dashboard/components/DetailCard";
import type { SalesOpDetail } from "@/modules/dashboard/opportunity/opportunity.types";
import { useEditSalesOp } from "@/modules/dashboard/opportunity/useSalesOpportunities";
import {
  IconBillList,
  IconChatLine,
  IconPen,
  IconPhone,
  IconUser,
} from "icons";
import { useState } from "react";
import { useForm } from "react-hook-form";
import Button from "st/components/Button";
import Combobox, {
  type ComboOption,
} from "st/components/Form/Combobox/Combobox";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import ComboboxData from "st/components/Form/ComboboxData";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextInput from "st/components/Form/TextInput";
import { GetApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { useModalRef } from "st/hooks/ModalRef";
import { useUserStore } from "st/store/user";
import { formatNumber } from "st/utils/parser";
import { toJalali } from "st/utils/utils";

type OpportunityBasicInfo = {
  title: string;
  customerType: string;
  customerName: string;
  phone: string;
  registeredAt: string;
  projectValue: string;
  accountManager: string;
  lastInteraction: string;
};

type OpportunityEditForm = {
  title: string;
  approximateValueToman: string;
  customerType: string;
  phone: string;
  owner: ComboOption | null;
  customer?: ComboOption;
};

const textOf = (value: unknown) =>
  typeof value === "string" && value.trim() ? value.trim() : "";

const formatDate = (value?: string | null) => {
  const text = textOf(value);
  return text ? toJalali(text) : "";
};

const customerTypeLabel = (value?: string | null) => {
  const raw = textOf(value);
  if (!raw) return "—";
  return PERSON_TYPE_ITEMS.find((item) => item.id === raw)?.label || raw;
};

const toViewInfo = (opportunity: SalesOpDetail): OpportunityBasicInfo => {
  const managerName = textOf(opportunity.ownerName);
  const managerRole = textOf(opportunity.ownerRole);
  const phone = textOf(opportunity.customerPhone);
  const interactionDate = formatDate(opportunity.lastInteractionAt);
  const interactionNote = textOf(opportunity.lastInteractionNote);
  const value =
    opportunity.approximateValueToman != null
      ? `${formatNumber(opportunity.approximateValueToman)} تومان`
      : "—";

  return {
    title: textOf(opportunity.title) || "—",
    customerName: opportunity?.customerName,
    customerType: customerTypeLabel(opportunity.customerType),
    phone: phone || "—",
    registeredAt: formatDate(opportunity.createdAt) || "—",
    projectValue: value,
    accountManager: managerRole
      ? `${managerName || "—"} (${managerRole})`
      : managerName || "—",
    lastInteraction:
      [interactionDate, interactionNote].filter(Boolean).join(" - ") || "—",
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

const mapMembersToOptions = (pageData: unknown): ComboOption[] => {
  const root = pageData as Record<string, unknown> | unknown[] | null;
  let list: unknown[] = [];
  if (Array.isArray(root)) {
    list = root;
  } else if (root && typeof root === "object") {
    const data = (root as { data?: unknown }).data;
    if (Array.isArray(data)) {
      list = data;
    } else if (data && typeof data === "object") {
      const nested = data as { members?: unknown[]; items?: unknown[] };
      list = nested.members ?? nested.items ?? [];
    } else {
      const direct = root as { members?: unknown[]; items?: unknown[] };
      list = direct.members ?? direct.items ?? [];
    }
  }

  return list
    .map((raw) => {
      const m = raw as {
        id?: string;
        userId?: string;
        fullName?: string;
        name?: string;
        user?: { id?: string; fullName?: string; name?: string } | null;
      };
      const userId = m.userId ?? m.user?.id ?? m.id ?? "";
      const name =
        m.fullName ?? m.name ?? m.user?.fullName ?? m.user?.name ?? "";
      return { id: String(userId), label: name || String(userId) };
    })
    .filter((item) => item.id);
};

type Props = {
  opportunity: SalesOpDetail;
};

const OpportunityBasicInfoCard = ({ opportunity }: Props) => {
  const viewInfo = toViewInfo(opportunity);
  const [isEditing, setIsEditing] = useState(false);
  const addCustomerRef = useModalRef();
  const workspaceId = useUserStore((s) => s.user?.activeWorkspace?.id);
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

  const fields: DetailField<OpportunityBasicInfo>[] = [
    {
      field: "title",
      label: "نام فرصت فروش",
      renderField: () => (
        <RField
          name="title"
          label="نام فرصت فروش"
          Component={TextInput}
          validate={validators.required}
          size="sm"
        />
      ),
    },
    {
      field: "customerName",
      label: "مشتری",
      renderField: () => (
        <ComboboxData
          url={GetApi.customers.url}
          queryKey={GetApi.customers.key}
          datakey="data.items"
          label="fullName"
          hasPagination
        >
          <RField
            name="customer"
            label="مشتری"
            Component={Combobox}
            canSearch
            validate={validators.required}
            emptyAction={{
              title: "مشتری پیدا نشد!",
              description: "برای افزودن مشتری، روی دکمه زیر کلیک کنید.",
              actionLabel: "افزودن مشتری",
              icon: <IconUser />,
              onAction: () => addCustomerRef.current.open(),
            }}
            onChange={(value) => {
              methods.setValue("customerType", value?.type);
              methods.setValue("phone", value?.primaryPhone);
            }}
            size="sm"
          />
        </ComboboxData>
      ),
    },
    {
      field: "customerType",
      label: "نوع مشتری",
      renderField: () => (
        <RField
          name="customerType"
          label="نوع مشتری"
          Component={ComboboxById}
          items={PERSON_TYPE_ITEMS}
          hasClear={false}
          size="sm"
        />
      ),
    },
    {
      field: "phone",
      label: "شماره تماس",
      render: ({ value }) => (
        <span dir="ltr">{value && value !== "—" ? String(value) : "—"}</span>
      ),
      renderField: () => (
        <RField
          name="phone"
          label="شماره تماس"
          Component={TextInput}
          number
          hasSeparator={false}
          maxLength={11}
          size="sm"
        />
      ),
    },
    {
      field: "registeredAt",
      label: "تاریخ ثبت",
      editable: false,
    },
    {
      field: "projectValue",
      label: "ارزش تقریبی پروژه",
      renderField: () => (
        <RField
          name="approximateValueToman"
          label="ارزش تقریبی پروژه"
          Component={TextInput}
          number
          hasSeparator
          Left={<p className="body-base text-font-neutral">تومان</p>}
          validate={validators.required}
          size="sm"
        />
      ),
    },
    {
      field: "accountManager",
      label: "مسئول پرونده",
      renderField: () =>
        workspaceId ? (
          <ComboboxData
            url={GetApi.workspaceMembers.url(workspaceId)}
            queryKey={GetApi.workspaceMembers.key(workspaceId)}
            transformData={mapMembersToOptions}
          >
            <RField
              name="owner"
              label="مسئول پرونده"
              Component={Combobox}
              canSearch
              portal
              validate={validators.required}
              size="sm"
            />
          </ComboboxData>
        ) : (
          <RField
            name="owner"
            label="مسئول پرونده"
            Component={Combobox}
            items={ownerFallbackItems}
            validate={validators.required}
          />
        ),
    },
    {
      field: "lastInteraction",
      label: "آخرین تعامل",
      cols: 2,
      editable: false,
    },
  ];

  const startEdit = () => {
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

    // Hidden ids/stage taken from existing opportunity (not shown on card).
    updateOpportunity({
      title: data.title.trim(),
      approximateValueToman: Number(data.approximateValueToman),
      customerId: data?.customer?.id,
      ownerUserId,
      description: textOf(opportunity.description) || null,
      stage: textOf(opportunity.stage) || "awareness",
      customerPhone: textOf(data.phone) || null,
      customerType: textOf(data.customerType) || null,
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
                >
                  ویرایش اطلاعات فرصت فروش
                </Button>
                <div className="gap-8x flex">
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
      <AddCustomerModal ref={addCustomerRef} />
    </>
  );
};

export default OpportunityBasicInfoCard;
