"use client";
import SectionTitle from "@/components/SectionTitle";
import Image from "next/image";
import { useForm } from "react-hook-form";
import Button from "st/components/Button";
import Combobox from "st/components/Form/Combobox/Combobox";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import TextInput from "st/components/Form/TextInput";
import { validators } from "st/constants/validators";
import { multiplyValidator } from "st/utils/utils";
import { IMAGE_HOVER_ZOOM } from "../home/cardSurface";

const ContactForm = () => {
  const methods = useForm();

  const handleSubmit = () => {};

  return (
    <section className="bg-surface-default py-40x lg:py-96x">
      <div className="home-section-x gap-40x flex flex-col">
        <div className="gap-24x flex flex-col">
          <h6 className="heading-b6 text-font-brand">فرم تماس با ما</h6>
          <SectionTitle>پیامت رو برای ما بفرست</SectionTitle>
          <p className="body-base">
            موضوعت را انتخاب کن و توضیحاتت را برای ما بنویس. با دریافت اطلاعات
            کامل‌تر، بررسی و پیگیری درخواستت آسان‌تر خواهد بود.
          </p>
        </div>
        <div className="gap-40x flex">
          <div className="rounded-16r group relative hidden basis-1/2 overflow-hidden lg:block">
            <Image
              src="/images/public/contact/contact-image.webp"
              alt=""
              fill
              sizes="(min-width: 1800px) 860px, 50vw"
              className={`object-cover ${IMAGE_HOVER_ZOOM}`}
            />
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-black/20"
            />
          </div>
          <RForm
            methods={methods}
            onSubmit={handleSubmit}
            className="bg-surface-defaultWhite rounded-16r p-24x gap-16x flex w-full flex-col shadow-lg lg:basis-1/2"
          >
            <RField
              name="fullName"
              label="نام و نام‌خانوادگی"
              Component={TextInput}
              placeholder="نام و نام‌خانوادگی را وارد کنید"
              validate={multiplyValidator([
                validators.required,
                validators.fullName,
              ])}
            />
            <RField
              name="phone"
              label="شماره تماس"
              Component={TextInput}
              placeholder="شماره تماس خود را وارد کنید"
              number
              hasSeparator={false}
              validate={multiplyValidator([
                validators.required,
                validators.mobileNumber,
              ])}
            />
            <RField
              name="category"
              label="موضوع پیام"
              placeholder="موضوع درخواستت را انتخاب کن"
              Component={Combobox}
            />
            <RField
              name="description"
              Component={TextAreaInput}
              label="توضیحات"
              placeholder="چطور می‌توانیم کمکت کنیم؟"
              validate={validators.required}
            />
            <Button className="w-full" type="button">
              ارسال‌پیام
            </Button>
          </RForm>
        </div>
      </div>
    </section>
  );
};

export default ContactForm;
