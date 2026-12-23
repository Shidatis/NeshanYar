"use client";

import Image from "next/image";
import { useState } from "react";
import type { Key } from "react-stately";
import { useForm } from "react-hook-form";
import Button from "st/components/Button";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import TextInput from "st/components/Form/TextInput";
import { ListContainer } from "st/components/ListContainer";
import RUnderlineTabs from "st/components/Tab/RUnderlineTabs";
import { GetApi, SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { useApiMutation } from "st/hooks/useApi";
import SurveyOptionCheckboxes from "./SurveyOptionCheckboxes";
import SurveyVisitorsList from "./SurveyVisitorsList";

const SURVEY_TABS = [
  { id: "form", label: "دیدن فرم مشخصات" },
  { id: "list", label: "ثبت شده‌ها" },
] as const;

const ACTIVITY_FIELD_OPTIONS = [
  { id: "تابلوسازی", label: "تابلوسازی" },
  { id: "چاپ", label: "چاپ" },
  { id: "سیستم های امنیتی", label: "سیستم های امنیتی" },
  { id: "مشتری عادی", label: "مشتری عادی" },
  { id: "سازمانی", label: "سازمانی" },
  { id: "فروشنده متریال", label: "فروشنده متریال" },
];

const REFERRAL_OPTIONS = [
  { id: "همکاری رادین", label: "همکاری رادین" },
  { id: "تابلویار", label: "تابلویار" },
  { id: "جذب نمایندگی", label: "جذب نمایندگی" },
  { id: "مشتری تهران", label: "مشتری تهران" },
  { id: "مشتری شهرستان", label: "مشتری شهرستان" },
  { id: "مشتری خارجی", label: "مشتری خارجی" },
  { id: "سازمان", label: "سازمان" },
  { id: "خرید یا فروش متریال", label: "خرید یا فروش متریال" },
  { id: "سایر", label: "سایر" },
];

type SurveyFormValues = {
  fullName: string;
  companyName: string;
  province: string;
  city: string;
  address: string;
  phone: string;
  activityField: string[];
  referral: string[];
  instagram: string;
  whatsapp: string;
  email: string;
  website: string;
  description: string;
};

type CreateVisitorBody = {
  fullName: string;
  phone: string;
  companyName?: string;
  province?: string;
  city?: string;
  address?: string;
  activityField?: string;
  referral?: string;
  instagram?: string;
  whatsapp?: string;
  email?: string;
  website?: string;
  description?: string;
};

const DEFAULT_VALUES: SurveyFormValues = {
  fullName: "",
  companyName: "",
  province: "",
  city: "",
  address: "",
  phone: "",
  activityField: [],
  referral: [],
  instagram: "",
  whatsapp: "",
  email: "",
  website: "",
  description: "",
};

const optionalText = (value?: string | null) => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
};

const SurveyPage = () => {
  const methods = useForm<SurveyFormValues>({
    defaultValues: DEFAULT_VALUES,
  });

  const [tab, setTab] = useState<Key>("form");

  const { mutate, isPending } = useApiMutation<unknown, CreateVisitorBody>({
    url: SendApi.createVisitor,
    method: "POST",
    successMessage: "اطلاعات شما ثبت شد.",
    invalidateQueries: [GetApi.adminVisitors.key],
    onSuccess: () => {
      methods.reset(DEFAULT_VALUES);
    },
  });

  const handleSubmit = (values: SurveyFormValues) => {
    mutate({
      fullName: values.fullName.trim(),
      phone: values.phone.trim(),
      companyName: optionalText(values.companyName),
      province: optionalText(values.province),
      city: optionalText(values.city),
      address: optionalText(values.address),
      activityField: optionalText(values.activityField.join("، ")),
      referral: optionalText(values.referral.join("، ")),
      instagram: optionalText(values.instagram),
      whatsapp: optionalText(values.whatsapp),
      email: optionalText(values.email),
      website: optionalText(values.website),
      description: optionalText(values.description),
    });
  };

  return (
    <main className="px-24x pt-48x pb-32x sm:px-40x sm:pt-64x sm:pb-48x bg-surface-default relative min-h-svh overflow-hidden">
      <div className="relative z-10 mx-auto flex w-full max-w-[960px] flex-col">
        <header className="mb-32x sm:mb-40x flex flex-col items-center text-center">
          <div className="gap-16x flex flex-row flex-wrap items-center justify-center">
            <Image
              src="/images/radin-logo.svg"
              alt="لوگو رادین"
              width={80}
              height={40}
              className="aspect-[2/1] h-10 w-auto sm:h-12"
              priority
            />
            <span
              aria-hidden="true"
              className="bg-border-subtle h-8 w-px shrink-0 sm:h-10"
            />
            <Image
              src="/images/Logotype.svg"
              alt="لوگو تابلویار"
              width={80}
              height={40}
              className="aspect-[2/1] h-10 w-auto sm:h-12"
              priority
            />
          </div>
          <p className="heading-5 text-font-default mt-8x">
            فرم مشخصات بازدید کنندگان
          </p>
        </header>

        <RUnderlineTabs
          ariaLabel="بخش‌های فرم بازدیدکنندگان"
          value={tab}
          onSelectChange={setTab}
          tabPanelClassName="pt-24x"
          items={[
            {
              id: SURVEY_TABS[0].id,
              label: SURVEY_TABS[0].label,
              render:
                tab === "form" ? (
                  <RForm
                    methods={methods}
                    onSubmit={handleSubmit}
                    showToastError
                    className="gap-16x gird-cols-1 mx-auto grid w-full max-w-[720px] md:grid-cols-2"
                  >
                    <RField
                      name="fullName"
                      label="نام و نام خانوادگی"
                      Component={TextInput}
                      autoComplete="name"
                      validate={validators.required}
                      className="md:col-span-2"
                    />
                    <RField
                      name="phone"
                      label="تلفن"
                      Component={TextInput}
                      number
                      hasSeparator={false}
                      autoComplete="tel"
                      validate={validators.required}
                    />
                    <RField
                      name="companyName"
                      label="نام شرکت"
                      Component={TextInput}
                      autoComplete="organization"
                    />
                    <RField
                      name="province"
                      label="استان"
                      Component={TextInput}
                      autoComplete="address-level1"
                    />
                    <RField
                      name="city"
                      label="شهرستان"
                      Component={TextInput}
                      autoComplete="address-level2"
                    />
                    <RField
                      name="address"
                      label="آدرس"
                      Component={TextInput}
                      autoComplete="street-address"
                      className="md:col-span-2"
                    />
                    <div className="gap-4x flex flex-col md:col-span-2">
                      <h6 className="heading-b6">زمینه فعالیت</h6>
                      <SurveyOptionCheckboxes
                        name="activityField"
                        options={ACTIVITY_FIELD_OPTIONS}
                      />
                    </div>
                    <div className="gap-4x flex flex-col md:col-span-2">
                      <h6 className="heading-b6">ارجاع</h6>
                      <SurveyOptionCheckboxes
                        name="referral"
                        options={REFERRAL_OPTIONS}
                      />
                    </div>
                    <RField
                      name="instagram"
                      label="اینستاگرام"
                      Component={TextInput}
                      autoComplete="username"
                    />
                    <RField
                      name="whatsapp"
                      label="شماره واتساپ"
                      Component={TextInput}
                      number
                      hasSeparator={false}
                      autoComplete="tel"
                    />
                    <RField
                      name="email"
                      label="ایمیل"
                      Component={TextInput}
                      autoComplete="email"
                      validate={validators.email}
                    />
                    <RField
                      name="website"
                      label="سایت"
                      Component={TextInput}
                      autoComplete="url"
                    />
                    <RField
                      name="description"
                      label="توضیحات"
                      Component={TextAreaInput}
                      className="md:col-span-2"
                    />
                    <Button
                      className="w-full md:col-span-2 md:w-auto md:justify-self-end"
                      type="submit"
                      isPending={isPending}
                    >
                      ثبت اطلاعات
                    </Button>
                  </RForm>
                ) : null,
            },
            {
              id: SURVEY_TABS[1].id,
              label: SURVEY_TABS[1].label,
              render:
                tab === "list" ? (
                  <ListContainer
                    url={GetApi.adminVisitors.url}
                    queryKey={GetApi.adminVisitors.key}
                    defaultPageSize={10}
                  >
                    <SurveyVisitorsList />
                  </ListContainer>
                ) : null,
            },
          ]}
        />
      </div>
    </main>
  );
};

export default SurveyPage;
