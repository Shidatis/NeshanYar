"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { IconBillList } from "icons";
import { PERSON_TYPE_ITEMS } from "@/constants/constants";
import DetailCard, {
  DetailField,
} from "@/modules/dashboard/components/DetailCard";
import Button from "st/components/Button";
import Combobox from "st/components/Form/Combobox/Combobox";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import ComboboxData from "st/components/Form/ComboboxData";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import TextInput from "st/components/Form/TextInput";
import { GetApi, SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { useApiMutation } from "st/hooks/useApi";
import { normalizeDigits } from "st/utils/parser";
import { multiplyValidator, toJalali } from "st/utils/utils";
import { CustomerDetail, CustomerLookup } from "../customer";

type CustomerGeneralInfo = {
  customerName: string;
  customerType: string;
  phone: string;
  registeredAt: string;
  job: string;
  acquaintanceMethod: string;
  address: string;
  email: string;
  ceo: string;
  accountManager: string;
  lastInteraction: string;
};

type CustomerEditForm = {
  customerName: string;
  customerType: string;
  phone: string;
  job: CustomerLookup | null;
  acquaintanceMethod: CustomerLookup | null;
  address: string;
  email: string;
  ceo: string;
  accountManager: string;
};

const emptyInfo: CustomerGeneralInfo = {
  customerName: "",
  customerType: "",
  phone: "",
  registeredAt: "",
  job: "",
  acquaintanceMethod: "",
  address: "",
  email: "",
  ceo: "",
  accountManager: "",
  lastInteraction: "",
};

const textOf = (value: unknown) =>
  typeof value === "string" && value.trim() ? value : "";

const formatDate = (value?: string | null) => {
  const text = textOf(value);
  return text ? toJalali(text) : "";
};

const toInfo = (customer?: CustomerDetail): CustomerGeneralInfo => {
  if (!customer) return emptyInfo;

  const managerName = textOf(customer.accountManagerName);
  const managerRole = textOf(customer.accountManagerRole);
  const interactionDate = formatDate(customer.lastInteractionAt);
  const interactionNote = textOf(customer.lastInteractionNote);

  return {
    customerName: customer.fullName ?? "",
    customerType: customer.type ?? "",
    phone: customer.primaryPhone ?? "",
    registeredAt: formatDate(customer.createdAt),
    job: customer.jobCategory?.label ?? "",
    acquaintanceMethod: customer.referralSource?.label ?? "",
    address: textOf(customer.address),
    email: "",
    ceo: "",
    accountManager: managerRole
      ? `${managerName} (${managerRole})`
      : managerName,
    lastInteraction: [interactionDate, interactionNote]
      .filter(Boolean)
      .join(" - "),
  };
};

const toEditForm = (
  info: CustomerGeneralInfo,
  customer?: CustomerDetail,
): CustomerEditForm => ({
  customerName: info.customerName,
  customerType: info.customerType,
  phone: info.phone,
  job: customer?.jobCategory ?? null,
  acquaintanceMethod: customer?.referralSource ?? null,
  address: info.address,
  email: info.email,
  ceo: info.ceo,
  accountManager: info.accountManager,
});

const nullableText = (value?: string | null) => textOf(value) || null;

const LEGAL_ONLY_FIELDS = new Set<keyof CustomerGeneralInfo>([
  "address",
  "ceo",
  "lastInteraction",
]);

const CustomerGeneralInfoCard = ({
  customer,
}: {
  customer?: CustomerDetail;
}) => {
  const viewInfo = toInfo(customer);
  const [isEditing, setIsEditing] = useState(false);
  const methods = useForm<CustomerEditForm>({
    defaultValues: toEditForm(viewInfo, customer),
  });
  const watchedCustomerType = useWatch({
    control: methods.control,
    name: "customerType",
  });
  const customerType = isEditing
    ? watchedCustomerType || viewInfo.customerType
    : viewInfo.customerType;
  const isIndividual = customerType === "individual";

  const { mutate: updateCustomer, isPending } = useApiMutation({
    url: customer?.id ? SendApi.customerEd(customer.id) : "",
    method: "PATCH",
    successMessage: "اطلاعات مشتری به‌روزرسانی شد",
    invalidateQueries: customer?.id
      ? [
          GetApi.customers.key,
          GetApi.customersSummary.key,
          GetApi.customer.key(customer.id),
        ]
      : [GetApi.customers.key, GetApi.customersSummary.key],
    onSuccess: () => setIsEditing(false),
  });

  const allFields: DetailField<CustomerGeneralInfo>[] = [
    {
      field: "customerName",
      label: "نام مشتری",
      renderField: () => (
        <RField
          name="customerName"
          label="نام مشتری"
          Component={TextInput}
          validate={validators.required}
          size="sm"
        />
      ),
    },
    {
      field: "customerType",
      label: "نوع مشتری",
      render: ({ value }) =>
        PERSON_TYPE_ITEMS.find((item) => item.id === value)?.label || "—",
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
      renderField: () => (
        <RField
          name="phone"
          label="شماره تماس"
          Component={TextInput}
          number
          hasSeparator={false}
          maxLength={11}
          validate={multiplyValidator([
            validators.required,
            validators.mobileNumber,
          ])}
          size="sm"
        />
      ),
    },
    {
      field: "registeredAt",
      label: "تاریخ ثبت‌",
      editable: false,
    },
    {
      field: "job",
      label: "شغل",
      renderField: () => (
        <ComboboxData
          url={GetApi.jobCategories.url}
          queryKey={GetApi.jobCategories.key}
          datakey="data"
        >
          <RField
            name="job"
            label="شغل"
            Component={Combobox}
            canSearch
            portal
            size="sm"
          />
        </ComboboxData>
      ),
    },
    {
      field: "acquaintanceMethod",
      label: "نحوه آشنایی",
      renderField: () => (
        <ComboboxData
          url={GetApi.referralSources.url}
          queryKey={GetApi.referralSources.key}
          datakey="data"
        >
          <RField
            name="acquaintanceMethod"
            label="نحوه آشنایی"
            Component={Combobox}
            canSearch
            portal
            size="sm"
          />
        </ComboboxData>
      ),
    },
    {
      field: "address",
      label: "آدرس دفتر مرکزی / کارخانه",
      renderField: () => (
        <RField
          name="address"
          label="آدرس دفتر مرکزی / کارخانه"
          Component={TextAreaInput}
          size="sm"
        />
      ),
    },
    {
      field: "email",
      label: "پست الکترونیک رسمی",
      renderField: () => (
        <RField
          name="email"
          label="پست الکترونیک رسمی"
          Component={TextInput}
          size="sm"
        />
      ),
    },
    {
      field: "ceo",
      label: "مدیرعامل",
      renderField: () => (
        <RField name="ceo" label="مدیرعامل" Component={TextInput} size="sm" />
      ),
    },
    {
      field: "accountManager",
      label: "مسئول پرونده مشتری",
      renderField: () => (
        <RField
          name="accountManager"
          label="مسئول پرونده مشتری"
          Component={TextInput}
          size="sm"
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
  const fields = allFields.filter(
    (field) => !(isIndividual && LEGAL_ONLY_FIELDS.has(field.field)),
  );

  const startEdit = () => {
    methods.reset(toEditForm(viewInfo, customer));
    setIsEditing(true);
  };

  const cancelEdit = () => {
    methods.reset(toEditForm(viewInfo, customer));
    setIsEditing(false);
  };

  const handleSave = (data: CustomerEditForm) => {
    if (!customer?.id) return;

    updateCustomer({
      fullName: data.customerName,
      primaryPhone: data.phone,
      type: data.customerType,
      secondaryPhone: nullableText(customer.secondaryPhone),
      birthDate: nullableText(customer.birthDate),
      provinceId: customer.province?.id ?? null,
      cityId: customer.city?.id ?? null,
      address: nullableText(data.address),
      jobCategoryId: data.job?.id ?? null,
      referralSourceId: data.acquaintanceMethod?.id ?? null,
      socialLink: nullableText(customer.socialLink),
    });
  };

  const phoneNumber = normalizeDigits(viewInfo.phone || "");
  const hasPhone = phoneNumber.length > 0;

  const handleCallCustomer = () => {
    if (!hasPhone) return;
    window.location.href = `tel:${phoneNumber}`;
  };

  const handleSendSms = () => {
    if (!hasPhone) return;
    window.location.href = `sms:${phoneNumber}`;
  };

  return (
    <RForm methods={methods} onSubmit={handleSave} className="w-full">
      <DetailCard
        title="اطلاعات عمومی"
        icon={<IconBillList />}
        data={viewInfo}
        fields={fields}
        isEditing={isEditing}
        viewFooter={
          <div className="gap-8x flex flex-wrap items-center justify-between">
            <Button
              type="button"
              color="secondary"
              variant="outlined"
              onPress={startEdit}
            >
              ویرایش اطلاعات مشتری
            </Button>
            <div className="gap-8x flex flex-wrap items-center lg:hidden">
              <Button
                type="button"
                color="ghost"
                onPress={handleCallCustomer}
                isDisabled={!hasPhone}
              >
                تماس با مشتری
              </Button>
              <Button
                type="button"
                color="ghost"
                onPress={handleSendSms}
                isDisabled={!hasPhone}
              >
                ارسال پیامک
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
              isDisabled={!customer?.id}
            >
              ذخیره تغییرات
            </Button>
          </div>
        }
      />
    </RForm>
  );
};

export default CustomerGeneralInfoCard;
