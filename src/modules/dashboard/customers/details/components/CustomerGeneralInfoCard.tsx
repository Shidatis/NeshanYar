"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { IconBillList } from "icons";
import { PERSON_TYPE_ITEMS } from "@/constants/constants";
import DetailCard, {
  DetailField,
} from "@/modules/dashboard/components/DetailCard";
import {
  CUSTOMER_FORM_EXCLUDED_FIELDS,
  useFormSettings,
} from "@/modules/dashboard/settings/form-settings/useFormSettings";
import Button from "st/components/Button";
import Combobox from "st/components/Form/Combobox/Combobox";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import ComboboxData from "st/components/Form/ComboboxData";
import CustomDatePicker from "st/components/Form/DatePicker/CustomDatePicker";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import TextInput from "st/components/Form/TextInput";
import LoadingSpinner from "st/components/LoadingSpinner";
import { GetApi, SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { useApiMutation } from "st/hooks/useApi";
import { normalizeDigits } from "st/utils/parser";
import { toJalali } from "st/utils/utils";
import { CustomerDetail, CustomerLookup } from "../customer";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";
import { useNotifyPlanLock } from "@/modules/dashboard/subscription/planLockNotice";

type CustomerGeneralInfo = {
  fullName: string;
  type: string;
  primaryPhone: string;
  secondaryPhone: string;
  birthDate: string;
  jobCategoryId: string;
  provinceId: string;
  cityId: string;
  address: string;
  referralSourceId: string;
  socialLink: string;
  description: string;
};

type CustomerEditForm = {
  fullName: string;
  type: string;
  primaryPhone: string;
  secondaryPhone: string;
  birthDate: string;
  jobCategoryId: CustomerLookup | null;
  provinceId: CustomerLookup | null;
  cityId: CustomerLookup | null;
  address: string;
  referralSourceId: CustomerLookup | null;
  socialLink: string;
  description: string;
};

const emptyInfo: CustomerGeneralInfo = {
  fullName: "",
  type: "",
  primaryPhone: "",
  secondaryPhone: "",
  birthDate: "",
  jobCategoryId: "",
  provinceId: "",
  cityId: "",
  address: "",
  referralSourceId: "",
  socialLink: "",
  description: "",
};

const textOf = (value: unknown) =>
  typeof value === "string" && value.trim() ? value : "";

const formatDate = (value?: string | null) => {
  const text = textOf(value);
  return text ? toJalali(text) : "";
};

const toInfo = (customer?: CustomerDetail): CustomerGeneralInfo => {
  if (!customer) return emptyInfo;

  return {
    fullName: customer.fullName ?? "",
    type: customer.type ?? "",
    primaryPhone: customer.primaryPhone ?? "",
    secondaryPhone: textOf(customer.secondaryPhone),
    birthDate: formatDate(customer.birthDate),
    jobCategoryId: customer.jobCategory?.label ?? "",
    provinceId: customer.province?.label ?? "",
    cityId: customer.city?.label ?? "",
    address: textOf(customer.address),
    referralSourceId: customer.referralSource?.label ?? "",
    socialLink: textOf(customer.socialLink),
    description: textOf(customer.description),
  };
};

const toEditForm = (
  info: CustomerGeneralInfo,
  customer?: CustomerDetail,
): CustomerEditForm => ({
  fullName: info.fullName,
  type: info.type,
  primaryPhone: info.primaryPhone,
  secondaryPhone: textOf(customer?.secondaryPhone),
  birthDate: textOf(customer?.birthDate),
  jobCategoryId: customer?.jobCategory ?? null,
  provinceId: customer?.province ?? null,
  cityId: customer?.city ?? null,
  address: info.address,
  referralSourceId: customer?.referralSource ?? null,
  socialLink: textOf(customer?.socialLink),
  description: textOf(customer?.description),
});

const nullableText = (value?: string | null) => textOf(value) || null;

const CustomerGeneralInfoCard = ({
  customer,
}: {
  customer?: CustomerDetail;
}) => {
  const { canOperate } = usePlanAccess();
  const canWriteCrm = canOperate("crm");
  const notifyPlanLock = useNotifyPlanLock();
  const viewInfo = toInfo(customer);
  const [isEditing, setIsEditing] = useState(false);
  const methods = useForm<CustomerEditForm>({
    defaultValues: toEditForm(viewInfo, customer),
  });
  const settings = useFormSettings("customer", {
    excludeFields: CUSTOMER_FORM_EXCLUDED_FIELDS,
  });
  const watchedProvince = useWatch({
    control: methods.control,
    name: "provinceId",
  });
  const provinceId = watchedProvince?.id;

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

  const fieldBuilders: Record<
    string,
    (label: string) => DetailField<CustomerGeneralInfo> | null
  > = {
    fullName: (label) => ({
      field: "fullName",
      label,
      renderField: () => (
        <RField
          name="fullName"
          label={label}
          Component={TextInput}
          validate={settings.validateOf("fullName", true)}
          size="sm"
        />
      ),
    }),
    type: (label) => ({
      field: "type",
      label,
      render: ({ value }) =>
        PERSON_TYPE_ITEMS.find((item) => item.id === value)?.label || "—",
      renderField: () => (
        <RField
          name="type"
          label={label}
          Component={ComboboxById}
          items={PERSON_TYPE_ITEMS}
          validate={settings.validateOf("type", true)}
          hasClear={false}
          size="sm"
        />
      ),
    }),
    primaryPhone: (label) => ({
      field: "primaryPhone",
      label,
      renderField: () => (
        <RField
          name="primaryPhone"
          label={label}
          Component={TextInput}
          number
          hasSeparator={false}
          maxLength={11}
          validate={settings.validateOf("primaryPhone", true, [
            validators.mobileNumber,
          ])}
          size="sm"
        />
      ),
    }),
    secondaryPhone: (label) => ({
      field: "secondaryPhone",
      label,
      renderField: () => (
        <RField
          name="secondaryPhone"
          label={label}
          Component={TextInput}
          number
          hasSeparator={false}
          maxLength={11}
          validate={settings.validateOf("secondaryPhone", false, [
            validators.mobileNumber,
          ])}
          size="sm"
        />
      ),
    }),
    birthDate: (label) => ({
      field: "birthDate",
      label,
      renderField: () => (
        <RField
          name="birthDate"
          label={label}
          Component={CustomDatePicker}
          validate={settings.validateOf("birthDate", false)}
          size="sm"
        />
      ),
    }),
    jobCategoryId: (label) => ({
      field: "jobCategoryId",
      label,
      renderField: () => (
        <ComboboxData
          url={GetApi.jobCategories.url}
          queryKey={GetApi.jobCategories.key}
          datakey="data"
        >
          <RField
            name="jobCategoryId"
            label={label}
            Component={Combobox}
            canSearch
            portal
            validate={settings.validateOf("jobCategoryId", false)}
            size="sm"
          />
        </ComboboxData>
      ),
    }),
    provinceId: (label) => ({
      field: "provinceId",
      label,
      renderField: () => (
        <ComboboxData
          url={GetApi.provinces.url}
          queryKey={GetApi.provinces.key}
          datakey="data"
        >
          <RField
            name="provinceId"
            label={label}
            Component={Combobox}
            canSearch
            portal
            hasClear={false}
            onChange={() => methods.setValue("cityId", null)}
            validate={settings.validateOf("provinceId", false)}
            size="sm"
          />
        </ComboboxData>
      ),
    }),
    cityId: (label) => ({
      field: "cityId",
      label,
      renderField: () => (
        <ComboboxData
          url={GetApi.cities.url}
          queryKey={GetApi.cities.key}
          datakey="data"
          params={{ provinceId }}
        >
          <RField
            name="cityId"
            label={label}
            Component={Combobox}
            canSearch
            portal
            isDisabled={!provinceId}
            validate={settings.validateOf("cityId", false)}
            size="sm"
          />
        </ComboboxData>
      ),
    }),
    address: (label) => ({
      field: "address",
      label,
      cols: 2,
      renderField: () => (
        <RField
          name="address"
          label={label}
          Component={TextAreaInput}
          validate={settings.validateOf("address", false)}
          size="sm"
        />
      ),
    }),
    referralSourceId: (label) => ({
      field: "referralSourceId",
      label,
      renderField: () => (
        <ComboboxData
          url={GetApi.referralSources.url}
          queryKey={GetApi.referralSources.key}
          datakey="data"
        >
          <RField
            name="referralSourceId"
            label={label}
            Component={Combobox}
            canSearch
            portal
            validate={settings.validateOf("referralSourceId", false)}
            size="sm"
          />
        </ComboboxData>
      ),
    }),
    socialLink: (label) => ({
      field: "socialLink",
      label,
      renderField: () => (
        <RField
          name="socialLink"
          label={label}
          Component={TextInput}
          validate={settings.validateOf("socialLink", false)}
          size="sm"
        />
      ),
    }),
    description: (label) => ({
      field: "description",
      label,
      cols: 2,
      renderField: () => (
        <RField
          name="description"
          label={label}
          Component={TextAreaInput}
          validate={settings.validateOf("description", false)}
          size="sm"
        />
      ),
    }),
  };

  const fields = (() => {
    const built = settings.fields.flatMap((setting) => {
      if (!(setting.alwaysRequired || setting.visible)) return [];
      const build = fieldBuilders[setting.field];
      if (!build) return [];
      const field = build(setting.label || setting.field);
      return field ? [field] : [];
    });
    // Wide fields (textarea / full-row) go last; keep relative order within groups.
    const compact = built.filter((field) => (field.cols ?? 1) === 1);
    const wide = built.filter((field) => (field.cols ?? 1) === 2);
    return [...compact, ...wide];
  })();

  const startEdit = () => {
    if (!canWriteCrm) {
      notifyPlanLock?.("crm");
      return;
    }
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
      fullName: data.fullName,
      primaryPhone: data.primaryPhone,
      type: data.type,
      secondaryPhone: nullableText(data.secondaryPhone),
      birthDate: nullableText(data.birthDate),
      provinceId: data.provinceId?.id ?? null,
      cityId: data.cityId?.id ?? null,
      address: nullableText(data.address),
      jobCategoryId: data.jobCategoryId?.id ?? null,
      referralSourceId: data.referralSourceId?.id ?? null,
      socialLink: nullableText(data.socialLink),
      description: nullableText(data.description),
    });
  };

  const phoneNumber = normalizeDigits(viewInfo.primaryPhone || "");
  const hasPhone = phoneNumber.length > 0;

  const handleCallCustomer = () => {
    if (!hasPhone) return;
    window.location.href = `tel:${phoneNumber}`;
  };

  const handleSendSms = () => {
    if (!hasPhone) return;
    window.location.href = `sms:${phoneNumber}`;
  };

  if (settings.isLoading) {
    return <LoadingSpinner fullPage={false} className="min-h-40 w-full" />;
  }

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
              planLocked={!canWriteCrm} planFeature="crm"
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
