"use client";

import { PERSON_TYPE_ITEMS } from "@/constants/constants";
import { IconClose } from "icons";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import Button from "st/components/Button";
import Combobox, {
  type ComboOption,
} from "st/components/Form/Combobox/Combobox";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import ComboboxData from "st/components/Form/ComboboxData";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import TextInput from "st/components/Form/TextInput";
import { GetApi, SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import { useUserStore } from "st/store/user";
import { multiplyValidator } from "st/utils/utils";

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
  jobCategoryId?: ComboOption["id"];
  provinceId?: ComboOption["id"];
  referralSourceId?: ComboOption["id"];
  cityId?: ComboOption["id"];
  description?: string;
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

function CustomerNameField() {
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
        label="نام مشتری"
        Component={TextInput}
        validate={validators.required}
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

export function AddCustomerFormContent({
  onCancel,
  onCreated,
}: AddCustomerFormContentProps) {
  const methods = useForm<any>({
    defaultValues: {
      customerType: PERSON_TYPE_ITEMS[0].id,
    },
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

  const handleSubmit = (values) => {
    mutate({
      type: values?.customerType,
      fullName: values?.customerName,
      primaryPhone: values?.phone,
      jobCategoryId: values?.job?.id,
      provinceId: values?.province?.id,
      referralSourceId: values?.meetingMethod?.id,
      cityId: values?.city?.id,
      description: values?.description,
    });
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
        <RField
          name="customerType"
          label="نوع مشتری"
          Component={ComboboxById}
          items={PERSON_TYPE_ITEMS}
          validate={validators.required}
          hasClear={false}
          portal
        />
        <CustomerNameField />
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
        />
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
          />
        </ComboboxData>
        <ComboboxData
          url={GetApi.provinces.url}
          queryKey={GetApi.provinces.key}
          datakey="data"
        >
          <RField
            name="province"
            label="انتخاب استان"
            Component={Combobox}
            canSearch
            hasClear={false}
            onChange={() => methods.setValue("city", null)}
            portal
          />
        </ComboboxData>
        <ComboboxData
          url={GetApi.cities.url}
          queryKey={GetApi.cities.key}
          datakey="data"
          params={{ provinceId }}
        >
          <RField
            name="city"
            label="انتخاب شهر"
            Component={Combobox}
            canSearch
            isDisabled={!provinceId}
            portal
          />
        </ComboboxData>
        <ComboboxData
          url={GetApi.referralSources.url}
          queryKey={GetApi.referralSources.key}
          datakey="data"
        >
          <RField
            name="meetingMethod"
            label="نحوه آشنایی"
            Component={Combobox}
            canSearch
            className="col-span-2"
            portal
          />
        </ComboboxData>
        <RField
          name="description"
          Component={TextAreaInput}
          label="توضیح کوتاه ( اختیاری )"
          placeholder="هرگونه توضیح اضافه در ارتباط با این فرصت فروش را اینجا وارد کنید."
          className="col-span-2"
        />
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
