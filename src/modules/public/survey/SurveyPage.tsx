"use client";

import Image from "next/image";
import { useForm } from "react-hook-form";
import RForm from "st/components/Form/RForm";

type SurveyFormValues = {
  fullName: string;
  companyName: string;
  city: string;
  address: string;
  phone: string;
  activity: string;
  instagram: string;
  whatsapp: string;
  email: string;
  website: string;
  notes: string;
};

const DEFAULT_VALUES: SurveyFormValues = {
  fullName: "",
  companyName: "",
  city: "",
  address: "",
  phone: "",
  activity: "",
  instagram: "",
  whatsapp: "",
  email: "",
  website: "",
  notes: "",
};

const FIELDS: {
  name: keyof SurveyFormValues;
  label: string;
  autoComplete?: string;
  inputMode?: "text" | "tel" | "email" | "url";
  dir?: "rtl" | "ltr";
  multiline?: boolean;
}[] = [
  { name: "fullName", label: "نام و نام خانوادگی", autoComplete: "name" },
  {
    name: "companyName",
    label: "نام شرکت",
    autoComplete: "organization",
  },
  { name: "city", label: "شهرستان", autoComplete: "address-level2" },
  { name: "address", label: "آدرس", autoComplete: "street-address" },
  {
    name: "phone",
    label: "تلفن",
    autoComplete: "tel",
    inputMode: "tel",
    dir: "ltr",
  },
  { name: "activity", label: "زمینه فعالیت" },
  {
    name: "instagram",
    label: "اینستاگرام",
    autoComplete: "username",
    dir: "ltr",
  },
  {
    name: "whatsapp",
    label: "شماره واتساپ",
    autoComplete: "tel",
    inputMode: "tel",
    dir: "ltr",
  },
  {
    name: "email",
    label: "ایمیل",
    autoComplete: "email",
    inputMode: "email",
    dir: "ltr",
  },
  {
    name: "website",
    label: "سایت",
    autoComplete: "url",
    inputMode: "url",
    dir: "ltr",
  },
  { name: "notes", label: "توضیحات", multiline: true },
];

const SurveyPage = () => {
  const methods = useForm<SurveyFormValues>({
    defaultValues: DEFAULT_VALUES,
  });

  return (
    <main className="relative min-h-svh overflow-hidden bg-white px-24x py-32x sm:px-40x sm:py-48x">
      <div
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
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-[720px] flex-col">
        <header className="mb-32x flex flex-col items-center text-center sm:mb-40x">
          <h1
            id="survey-title"
            className="text-[32px] leading-tight font-bold text-black sm:text-[40px]"
          >
            تابلویار
          </h1>
          <p className="mt-8x text-[20px] text-black sm:text-[24px]">
            فرم مشخصات بازدید کنندگان
          </p>
        </header>

        <RForm
          methods={methods}
          onSubmit={() => undefined}
          className="flex flex-col gap-20x sm:gap-24x"
        >
          {FIELDS.map((field) => {
            const id = `survey-${field.name}`;
            return (
              <div
                key={field.name}
                className="flex items-baseline gap-8x"
              >
                <label
                  htmlFor={id}
                  className="shrink-0 text-[18px] font-medium text-black sm:text-[20px]"
                >
                  {field.label} :
                </label>
                {field.multiline ? (
                  <textarea
                    id={id}
                    rows={3}
                    className="min-h-[72px] min-w-0 flex-1 resize-y border-0 border-b border-black/20 bg-transparent px-4x py-4x text-[18px] text-black outline-none focus:border-black"
                    {...methods.register(field.name)}
                  />
                ) : (
                  <input
                    id={id}
                    type={
                      field.inputMode === "email"
                        ? "email"
                        : field.inputMode === "url"
                          ? "url"
                          : field.inputMode === "tel"
                            ? "tel"
                            : "text"
                    }
                    autoComplete={field.autoComplete}
                    inputMode={field.inputMode}
                    dir={field.dir}
                    className="min-w-0 flex-1 border-0 border-b border-black/20 bg-transparent px-4x py-4x text-[18px] text-black outline-none focus:border-black"
                    {...methods.register(field.name)}
                  />
                )}
              </div>
            );
          })}
        </RForm>
      </div>
    </main>
  );
};

export default SurveyPage;
