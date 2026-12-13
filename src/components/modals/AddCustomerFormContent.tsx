"use client";

import { PERSON_TYPE_ITEMS } from "@/constants/constants";
import {
  CUSTOMER_FORM_EXCLUDED_FIELDS,
  useFormSettings,
} from "@/modules/dashboard/settings/form-settings/useFormSettings";
import { IconClose } from "icons";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import Button from "st/components/Button";
import Combobox, {
  type ComboOption,
} from "st/components/Form/Combobox/Combobox";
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
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import { useUserStore } from "st/store/user";

export type CreatedCustomerOption = ComboOption & {
  type: string;
  primaryPhone: string;
};

type CreateCustomerResponse = {
  id?: string | number;
  data?: { id?: string | number };
};

type CreateCustomerBody = {
  type: string;
  fullName: string;
  primaryPhone: string;
  secondaryPhone?: string;
  birthDate?: string;
  jobCategoryId?: ComboOption["id"];
  provinceId?: ComboOption["id"];
  cityId?: ComboOption["id"];
  address?: string;
  referralSourceId?: ComboOption["id"];
  socialLink?: string;
  description?: string;
};

type AddCustomerFormValues = {
  customerType: string;
  customerName: string;
  phone: string;
  secondaryPhone: string;
  birthDate: string;
  job: ComboOption | null;
  province: ComboOption | null;
  city: ComboOption | null;
  address: string;
  meetingMethod: ComboOption | null;
  socialLink: string;
  description: string;
};

type AddCustomerFormContentProps = {
  onCancel: () => void;
  onCreated?: (customer: CreatedCustomerOption) => void;
};

const MIN_CUSTOMER_NAME_LENGTH = 3;
const CUSTOMER_NAME_DEBOUNCE_MS = 350;
const CUSTOMER_NAME_RESULT_LIMIT = 5;

type CustomerNameMatch = {
  id: string | number;
  fullName: string;
};

type CustomerNameSearchResponse = {
  data?: CustomerNameMatch[] | { items?: CustomerNameMatch[] };
};

function CustomerNameField({
  label,
  validate,
}: {
  label: string;
  validate?: (value: unknown) => string | undefined;
}) {
  const name = useWatch({ name: "customerName" })?.trim() ?? "";
  const [debouncedName, setDebouncedName] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const canSearch = name.length >= MIN_CUSTOMER_NAME_LENGTH;

  useEffect(() => {
    if (!canSearch) return;

    const timeout = window.setTimeout(
      () => setDebouncedName(name),
      CUSTOMER_NAME_DEBOUNCE_MS,
    );
    return () => window.clearTimeout(timeout);
  }, [canSearch, name]);

  const search = canSearch && name === debouncedName ? debouncedName : "";
  const { data, isError } = useApiQuery<CustomerNameSearchResponse>({
    url: GetApi.customers.url,
    queryKey: [...GetApi.customers.key, "similar-names"],
    params: { name: search, limit: CUSTOMER_NAME_RESULT_LIMIT },
    queryOptions: {
      enabled: Boolean(search),
      staleTime: 30_000,
      retry: false,
      refetchOnWindowFocus: false,
    },
    hasToast: false,
  });

  const matches = Array.isArray(data?.data) ? data.data : data?.data?.items;
  const showPanel =
    isFocused &&
    !isDismissed &&
    Boolean(search) &&
    (isError || Boolean(matches?.length));

  return (
    <div
      className="relative w-full self-start"
      onFocusCapture={(event) => {
        // TextInput stops the focus event from bubbling.
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsFocused(true);
          setIsDismissed(false);
        }
      }}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsFocused(false);
        }
      }}
      onKeyDownCapture={(event) => {
        if (event.key !== "Escape" || !showPanel) return;
        event.preventDefault();
        event.stopPropagation();
        setIsDismissed(true);
      }}
    >
      <RField
        name="customerName"
        label={label}
        Component={TextInput}
        validate={validate}
        onChange={() => setIsDismissed(false)}
      />
      <div aria-live="polite" className="absolute inset-x-0 top-full z-20">
        {showPanel && (
          <div
            tabIndex={-1}
            className="bg-surface-defaultWhite border-border-subtle mt-4x max-h-48 overflow-y-auto rounded-lg border shadow-md"
          >
            {isError ? (
              <p className="body-sm text-font-secondary px-3 py-2">
                بررسی نام‌های مشابه انجام نشد
              </p>
            ) : (
              <>
                <p className="body-xs text-font-secondary px-3 pt-2 pb-1">
                  مشتری‌های ثبت‌شده با نام مشابه
                </p>
                <ul className="body-base pb-1">
                  {matches
                    ?.slice(0, CUSTOMER_NAME_RESULT_LIMIT)
                    .map((customer) => (
                      <li key={customer.id} className="px-3 py-1 break-words">
                        {customer.fullName}
                      </li>
                    ))}
                </ul>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const optionalText = (value?: string | null) => {
  const text = value?.trim();
  return text ? text : undefined;
};

export function AddCustomerFormContent({
  onCancel,
  onCreated,
}: AddCustomerFormContentProps) {
  const methods = useForm<AddCustomerFormValues>({
    defaultValues: {
      customerType: PERSON_TYPE_ITEMS[0].id,
      customerName: "",
      phone: "",
      secondaryPhone: "",
      birthDate: "",
      job: null,
      province: null,
      city: null,
      address: "",
      meetingMethod: null,
      socialLink: "",
      description: "",
    },
  });

  const settings = useFormSettings("customer", {
    excludeFields: CUSTOMER_FORM_EXCLUDED_FIELDS,
  });

  const provinceId = useWatch({
    control: methods.control,
    name: "province",
  })?.id;

  const { mutate, isPending } = useApiMutation<
    CreateCustomerResponse,
    CreateCustomerBody
  >({
    url: SendApi.createCustomer,
    successMessage: "مشتری جدید ثبت شد",
    onSuccess: (response, body) => {
      useUserStore.getState().markProgress("hasCustomer");
      const id = response?.data?.id ?? response?.id;
      if (id != null) {
        onCreated?.({
          id,
          label: body.fullName,
          type: body.type,
          primaryPhone: body.primaryPhone,
        });
      }
      methods.reset();
      onCancel();
    },
    invalidateQueries: [GetApi.customers.key, GetApi.customersSummary.key],
  });

  const handleSubmit = (values: AddCustomerFormValues) => {
    const body: CreateCustomerBody = {
      type: values.customerType,
      fullName: values.customerName.trim(),
      primaryPhone: values.phone,
    };

    const secondaryPhone = optionalText(values.secondaryPhone);
    if (secondaryPhone) body.secondaryPhone = secondaryPhone;

    const birthDate = optionalText(values.birthDate);
    if (birthDate) body.birthDate = birthDate;

    if (values.job?.id != null) body.jobCategoryId = values.job.id;
    if (values.province?.id != null) body.provinceId = values.province.id;
    if (values.city?.id != null) body.cityId = values.city.id;

    const address = optionalText(values.address);
    if (address) body.address = address;

    if (values.meetingMethod?.id != null) {
      body.referralSourceId = values.meetingMethod.id;
    }

    const socialLink = optionalText(values.socialLink);
    if (socialLink) body.socialLink = socialLink;

    const description = optionalText(values.description);
    if (description) body.description = description;

    mutate(body);
  };

  if (settings.isLoading) {
    return <LoadingSpinner fullPage={false} className="min-h-60 w-full" />;
  }

  const show = {
    type: settings.isVisible("type", true),
    fullName: settings.isVisible("fullName", true),
    primaryPhone: settings.isVisible("primaryPhone", true),
    secondaryPhone: settings.isVisible("secondaryPhone", false),
    birthDate: settings.isVisible("birthDate", false),
    jobCategoryId: settings.isVisible("jobCategoryId", true),
    provinceId: settings.isVisible("provinceId", true),
    cityId: settings.isVisible("cityId", true),
    address: settings.isVisible("address", false),
    referralSourceId: settings.isVisible("referralSourceId", true),
    socialLink: settings.isVisible("socialLink", false),
    description: settings.isVisible("description", true),
  };

  return (
    <RForm
      methods={methods}
      onSubmit={handleSubmit}
      className="gap-24x flex flex-col"
    >
      <div className="gap-4x flex justify-between">
        <div className="gap-2x flex flex-col">
          <h6 className="heading-b6">افزودن مشتری</h6>
          <p className="body-base">پرونده مشتری را در چند قدم کوتاه ثبت کنید</p>
        </div>
        <Button
          iconLeft={<IconClose />}
          aria-label="بستن"
          color="ghost"
          shape="rounded"
          onPress={onCancel}
          className="hidden sm:block"
        />
      </div>
      <div className="gap-24x flex flex-col sm:grid sm:grid-cols-2">
        {show.type ? (
          <RField
            name="customerType"
            label={settings.labelOf("type", "نوع مشتری")}
            Component={ComboboxById}
            items={PERSON_TYPE_ITEMS}
            validate={settings.validateOf("type", true)}
            hasClear={false}
            portal
          />
        ) : null}
        {show.fullName ? (
          <CustomerNameField
            label={settings.labelOf("fullName", "نام و نام خانوادگی")}
            validate={settings.validateOf("fullName", true)}
          />
        ) : null}
        {show.primaryPhone ? (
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
          />
        ) : null}
        {show.secondaryPhone ? (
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
          />
        ) : null}
        {show.birthDate ? (
          <RField
            name="birthDate"
            label={settings.labelOf("birthDate", "تاریخ تولد")}
            Component={CustomDatePicker}
            validate={settings.validateOf("birthDate", false)}
          />
        ) : null}
        {show.jobCategoryId ? (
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
            />
          </ComboboxData>
        ) : null}
        {show.provinceId ? (
          <ComboboxData
            url={GetApi.provinces.url}
            queryKey={GetApi.provinces.key}
            datakey="data"
          >
            <RField
              name="province"
              label={settings.labelOf("provinceId", "انتخاب استان")}
              Component={Combobox}
              canSearch
              hasClear={false}
              onChange={() => methods.setValue("city", null)}
              portal
              validate={settings.validateOf("provinceId", false)}
            />
          </ComboboxData>
        ) : null}
        {show.cityId ? (
          <ComboboxData
            url={GetApi.cities.url}
            queryKey={GetApi.cities.key}
            datakey="data"
            params={{ provinceId }}
          >
            <RField
              name="city"
              label={settings.labelOf("cityId", "انتخاب شهر")}
              Component={Combobox}
              canSearch
              isDisabled={!provinceId}
              portal
              validate={settings.validateOf("cityId", false)}
            />
          </ComboboxData>
        ) : null}
        {show.address ? (
          <RField
            name="address"
            label={settings.labelOf("address", "آدرس")}
            Component={TextAreaInput}
            className="col-span-2"
            validate={settings.validateOf("address", false)}
          />
        ) : null}
        {show.referralSourceId ? (
          <ComboboxData
            url={GetApi.referralSources.url}
            queryKey={GetApi.referralSources.key}
            datakey="data"
          >
            <RField
              name="meetingMethod"
              label={settings.labelOf("referralSourceId", "منبع آشنایی")}
              Component={Combobox}
              canSearch
              className="col-span-2"
              portal
              validate={settings.validateOf("referralSourceId", false)}
            />
          </ComboboxData>
        ) : null}
        {show.socialLink ? (
          <RField
            name="socialLink"
            label={settings.labelOf("socialLink", "لینک شبکه اجتماعی")}
            Component={TextInput}
            className="col-span-2"
            validate={settings.validateOf("socialLink", false)}
          />
        ) : null}
        {show.description ? (
          <RField
            name="description"
            Component={TextAreaInput}
            label={settings.labelOf("description", "توضیحات")}
            placeholder="هرگونه توضیح اضافه در ارتباط با این مشتری را اینجا وارد کنید."
            className="col-span-2"
            validate={settings.validateOf("description", false)}
          />
        ) : null}
      </div>
      <div className="pt-12x gap-16x border-border-subtle flex flex-col-reverse border-t border-dashed sm:flex-row">
        <Button color="ghost" className="w-full" onPress={onCancel}>
          لغو و بازگشت
        </Button>
        <Button className="w-full" type="submit" isPending={isPending}>
          ثبت مشتری
        </Button>
      </div>
    </RForm>
  );
}
