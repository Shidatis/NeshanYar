"use client";

import Image from "next/image";
import { useForm, useWatch } from "react-hook-form";
import Button from "st/components/Button";
import Combobox, {
  type ComboOption,
} from "st/components/Form/Combobox/Combobox";
import ComboboxData from "st/components/Form/ComboboxData";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import TextInput from "st/components/Form/TextInput";
import { GetApi, SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { useApiMutation } from "st/hooks/useApi";

type SurveyFormValues = {
  fullName: string;
  companyName: string;
  province: ComboOption | null;
  city: ComboOption | null;
  address: string;
  phone: string;
  activityField: string;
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
  instagram?: string;
  whatsapp?: string;
  email?: string;
  website?: string;
  description?: string;
};

const DEFAULT_VALUES: SurveyFormValues = {
  fullName: "",
  companyName: "",
  province: null,
  city: null,
  address: "",
  phone: "",
  activityField: "",
  instagram: "",
  whatsapp: "",
  email: "",
  website: "",
  description: "",
};

const optionalText = (value?: string) => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
};

const SurveyPage = () => {
  const methods = useForm<SurveyFormValues>({
    defaultValues: DEFAULT_VALUES,
  });
  const provinceId = useWatch({
    control: methods.control,
    name: "province",
  })?.id;

  const { mutate, isPending } = useApiMutation<unknown, CreateVisitorBody>({
    url: SendApi.createVisitor,
    method: "POST",
    successMessage: "اطلاعات شما ثبت شد.",
    onSuccess: () => {
      methods.reset(DEFAULT_VALUES);
    },
  });

  const handleSubmit = (values: SurveyFormValues) => {
    mutate({
      fullName: values.fullName.trim(),
      phone: values.phone.trim(),
      companyName: optionalText(values.companyName),
      province: optionalText(values.province?.label),
      city: optionalText(values.city?.label),
      address: optionalText(values.address),
      activityField: optionalText(values.activityField),
      instagram: optionalText(values.instagram),
      whatsapp: optionalText(values.whatsapp),
      email: optionalText(values.email),
      website: optionalText(values.website),
      description: optionalText(values.description),
    });
  };

  return (
    <main className="px-24x py-32x sm:px-40x sm:py-48x relative min-h-svh overflow-hidden bg-white">
      {/* <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <Image
          src="/images/Logotype.svg"
          alt=""
          width={720}
          height={360}
          className="h-auto w-[min(86vw,560px)] opacity-[0.08] grayscale"
          priority
        />
      </div> */}

      <div className="relative z-10 mx-auto flex w-full max-w-[720px] flex-col">
        <header className="mb-32x sm:mb-40x flex flex-col items-center text-center">
          <Image
            src="/images/Logotype.svg"
            alt=""
            width={120}
            height={90}
            className="h-auto"
            priority
          />
          <p className="heading-5 text-font-default mt-8x">
            فرم مشخصات بازدید کنندگان
          </p>
        </header>

        <RForm
          methods={methods}
          onSubmit={handleSubmit}
          showToastError
          className="gap-16x gird-cols-1 grid md:grid-cols-2"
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
            name="companyName"
            label="نام شرکت"
            Component={TextInput}
            autoComplete="organization"
          />
          <RField
            name="activityField"
            label="زمینه فعالیت"
            Component={TextInput}
          />
          <ComboboxData
            url={GetApi.provinces.url}
            queryKey={GetApi.provinces.key}
            datakey="data"
          >
            <RField
              name="province"
              label="استان"
              Component={Combobox}
              canSearch
              onChange={() => methods.setValue("city", null)}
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
              label="شهرستان"
              Component={Combobox}
              canSearch
              isDisabled={!provinceId}
            />
          </ComboboxData>
          <RField
            name="address"
            label="آدرس"
            Component={TextInput}
            autoComplete="street-address"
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
          />
          <Button
            className="w-full md:col-span-2 md:w-auto md:justify-self-end"
            type="submit"
            isPending={isPending}
          >
            ثبت اطلاعات
          </Button>
        </RForm>
      </div>
    </main>
  );
};

export default SurveyPage;
