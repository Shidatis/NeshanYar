"use client";
import { useForm } from "react-hook-form";
import Button from "st/components/Button";
import Combobox from "st/components/Form/Combobox/Combobox";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import TextInput from "st/components/Form/TextInput";
import { validators } from "st/constants/validators";
import { multiplyValidator } from "st/utils/utils";

const ContactFormFields = () => {
  const methods = useForm();

  const handleSubmit = () => {};

  return (
    <RForm
      methods={methods}
      onSubmit={handleSubmit}
      showToastError
      className="bg-surface-defaultWhite rounded-16r p-24x gap-16x flex w-full flex-col shadow-lg lg:basis-1/2"
    >
      <RField
        name="fullName"
        label="نام و نام‌خانوادگی"
        Component={TextInput}
        placeholder="نام و نام‌خانوادگی را وارد کنید"
        autoComplete="name"
        validate={multiplyValidator([validators.required, validators.fullName])}
      />
      <RField
        name="phone"
        label="شماره تماس"
        Component={TextInput}
        placeholder="شماره تماس خود را وارد کنید"
        number
        hasSeparator={false}
        autoComplete="tel"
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
      <Button className="w-full" type="submit">
        ارسال‌پیام
      </Button>
    </RForm>
  );
};

export default ContactFormFields;
