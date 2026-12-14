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

type CustomerGeneralInfo = {
  customerName: string;
  customerType: string;
  phone: string;
  secondaryPhone: string;
  birthDate: string;
  registeredAt: string;
  job: string;
  province: string;
  city: string;
  acquaintanceMethod: string;
  address: string;
  socialLink: string;
  accountManager: string;
  lastInteraction: string;
};

type CustomerEditForm = {
  customerName: string;
  customerType: string;
  phone: string;
  secondaryPhone: string;
  birthDate: string;
  job: CustomerLookup | null;
  province: CustomerLookup | null;
  city: CustomerLookup | null;
  acquaintanceMethod: CustomerLookup | null;
  address: string;
  socialLink: string;
  accountManager: string;
};

const emptyInfo: CustomerGeneralInfo = {
  customerName: "",
  customerType: "",
  phone: "",
  secondaryPhone: "",
  birthDate: "",
  registeredAt: "",
  job: "",
  province: "",
  city: "",
  acquaintanceMethod: "",
  address: "",
  socialLink: "",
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
    secondaryPhone: textOf(customer.secondaryPhone),
    birthDate: formatDate(customer.birthDate),
    registeredAt: formatDate(customer.createdAt),
    job: customer.jobCategory?.label ?? "",
    province: customer.province?.label ?? "",
    city: customer.city?.label ?? "",
    acquaintanceMethod: customer.referralSource?.label ?? "",
    address: textOf(customer.address),
    socialLink: textOf(customer.socialLink),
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
  secondaryPhone: textOf(customer?.secondaryPhone),
  birthDate: textOf(customer?.birthDate),
  job: customer?.jobCategory ?? null,
  province: customer?.province ?? null,
  city: customer?.city ?? null,
  acquaintanceMethod: customer?.referralSource ?? null,
  address: info.address,
  socialLink: textOf(customer?.socialLink),
  accountManager: info.accountManager,
});

const nullableText = (value?: string | null) => textOf(value) || null;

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
  const settings = useFormSettings("customer", {
    excludeFields: CUSTOMER_FORM_EXCLUDED_FIELDS,
  });
  const watchedProvince = useWatch({
    control: methods.control,
    name: "province",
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

  const allFields: DetailField<CustomerGeneralInfo>[] = [
    {
      field: "customerName",
      label: settings.labelOf("fullName", "نام و نام خانوادگی"),
      renderField: () => (
        <RField
          name="customerName"
          label={settings.labelOf("fullName", "نام و نام خانوادگی")}
          Component={TextInput}
          validate={settings.validateOf("fullName", true)}
          size="sm"
        />
      ),
    },
    {
      field: "customerType",
      label: settings.labelOf("type", "نوع مشتری"),
      render: ({ value }) =>
        PERSON_TYPE_ITEMS.find((item) => item.id === value)?.label || "—",
      renderField: () => (
        <RField
          name="customerType"
          label={settings.labelOf("type", "نوع مشتری")}
          Component={ComboboxById}
          items={PERSON_TYPE_ITEMS}
          validate={settings.validateOf("type", true)}
          hasClear={false}
          size="sm"
        />
      ),
    },
    {
      field: "phone",
      label: settings.labelOf("primaryPhone", "شماره تماس"),
      renderField: () => (
        <RField
          name="phone"
          label={settings.labelOf("primaryPhone", "شماره تماس")}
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
    },
    {
      field: "secondaryPhone",
      label: settings.labelOf("secondaryPhone", "شماره تماس دوم"),
      renderField: () => (
        <RField
          name="secondaryPhone"
          label={settings.labelOf("secondaryPhone", "شماره تماس دوم")}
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
    },
    {
      field: "birthDate",
      label: settings.labelOf("birthDate", "تاریخ تولد"),
      renderField: () => (
        <RField
          name="birthDate"
          label={settings.labelOf("birthDate", "تاریخ تولد")}
          Component={CustomDatePicker}
          validate={settings.validateOf("birthDate", false)}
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
      label: settings.labelOf("jobCategoryId", "شغل"),
      renderField: () => (
        <ComboboxData
          url={GetApi.jobCategories.url}
          queryKey={GetApi.jobCategories.key}
          datakey="data"
        >
          <RField
            name="job"
            label={settings.labelOf("jobCategoryId", "شغل")}
            Component={Combobox}
            canSearch
            portal
            validate={settings.validateOf("jobCategoryId", false)}
            size="sm"
          />
        </ComboboxData>
      ),
    },
    {
      field: "province",
      label: settings.labelOf("provinceId", "استان"),
      renderField: () => (
        <ComboboxData
          url={GetApi.provinces.url}
          queryKey={GetApi.provinces.key}
          datakey="data"
        >
          <RField
            name="province"
            label={settings.labelOf("provinceId", "استان")}
            Component={Combobox}
            canSearch
            portal
            hasClear={false}
            onChange={() => methods.setValue("city", null)}
            validate={settings.validateOf("provinceId", false)}
            size="sm"
          />
        </ComboboxData>
      ),
    },
    {
      field: "city",
      label: settings.labelOf("cityId", "شهر"),
      renderField: () => (
        <ComboboxData
          url={GetApi.cities.url}
          queryKey={GetApi.cities.key}
          datakey="data"
          params={{ provinceId }}
        >
          <RField
            name="city"
            label={settings.labelOf("cityId", "شهر")}
            Component={Combobox}
            canSearch
            portal
            isDisabled={!provinceId}
            validate={settings.validateOf("cityId", false)}
            size="sm"
          />
        </ComboboxData>
      ),
    },
    {
      field: "acquaintanceMethod",
      label: settings.labelOf("referralSourceId", "منبع آشنایی"),
      renderField: () => (
        <ComboboxData
          url={GetApi.referralSources.url}
          queryKey={GetApi.referralSources.key}
          datakey="data"
        >
          <RField
            name="acquaintanceMethod"
            label={settings.labelOf("referralSourceId", "منبع آشنایی")}
            Component={Combobox}
            canSearch
            portal
            validate={settings.validateOf("referralSourceId", false)}
            size="sm"
          />
        </ComboboxData>
      ),
    },
    {
      field: "address",
      label: settings.labelOf("address", "آدرس"),
      renderField: () => (
        <RField
          name="address"
          label={settings.labelOf("address", "آدرس")}
          Component={TextAreaInput}
          validate={settings.validateOf("address", false)}
          size="sm"
        />
      ),
    },
    {
      field: "socialLink",
      label: settings.labelOf("socialLink", "لینک شبکه اجتماعی"),
      renderField: () => (
        <RField
          name="socialLink"
          label={settings.labelOf("socialLink", "لینک شبکه اجتماعی")}
          Component={TextInput}
          validate={settings.validateOf("socialLink", false)}
          size="sm"
        />
      ),
    },
    {
      field: "accountManager",
      label: "مسئول پرونده مشتری",
      editable: false,
    },
    {
      field: "lastInteraction",
      label: "آخرین تعامل",
      cols: 2,
      editable: false,
    },
  ];

  const fields = allFields.filter((field) => {
    switch (field.field) {
      case "customerName":
        return settings.isVisible("fullName", true);
      case "customerType":
        return settings.isVisible("type", true);
      case "phone":
        return settings.isVisible("primaryPhone", true);
      case "secondaryPhone":
        return settings.isVisible("secondaryPhone", false);
      case "birthDate":
        return settings.isVisible("birthDate", false);
      case "job":
        return settings.isVisible("jobCategoryId", true);
      case "province":
        return settings.isVisible("provinceId", true);
      case "city":
        return settings.isVisible("cityId", true);
      case "acquaintanceMethod":
        return settings.isVisible("referralSourceId", true);
      case "address":
        return settings.isVisible("address", false);
      case "socialLink":
        return settings.isVisible("socialLink", false);
      default:
        return true;
    }
  });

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
      secondaryPhone: nullableText(data.secondaryPhone),
      birthDate: nullableText(data.birthDate),
      provinceId: data.province?.id ?? null,
      cityId: data.city?.id ?? null,
      address: nullableText(data.address),
      jobCategoryId: data.job?.id ?? null,
      referralSourceId: data.acquaintanceMethod?.id ?? null,
      socialLink: nullableText(data.socialLink),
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
