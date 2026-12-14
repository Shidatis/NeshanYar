"use client";

import { useForm } from "react-hook-form";
import Button from "st/components/Button";
import Combobox, {
  type ComboOption,
} from "st/components/Form/Combobox/Combobox";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import TextInput from "st/components/Form/TextInput";
import { SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { useApiMutation } from "st/hooks/useApi";
import { multiplyValidator } from "st/utils/utils";

const CONTACT_SUBJECTS: ComboOption[] = [
  { id: "technical_support", label: "پشتیبانی فنی" },
  { id: "sales_subscription", label: "فروش و اشتراک" },
  { id: "sign_pricing", label: "محاسبه قیمت تابلو" },
  { id: "loan_credit", label: "وام و اعتبار" },
  { id: "account_access", label: "حساب کاربری و ورود" },
  { id: "bug_report", label: "گزارش خطا" },
  { id: "suggestion", label: "پیشنهاد بهبود" },
  { id: "other", label: "سایر" },
];

type ContactFormValues = {
  fullName: string;
  phone: string;
  subject: ComboOption | null;
  body: string;
};

type ContactUsBody = {
  fullName: string;
  phone: string;
  subject: string;
  body: string;
};

const DEFAULT_VALUES: ContactFormValues = {
  fullName: "",
  phone: "",
  subject: null,
  body: "",
};

const ContactFormFields = () => {
  const methods = useForm<ContactFormValues>({
    defaultValues: DEFAULT_VALUES,
  });

  const { mutate, isPending } = useApiMutation<unknown, ContactUsBody>({
    url: SendApi.contactUs,
    method: "POST",
    successMessage: "پیام شما با موفقیت ارسال شد",
    onSuccess: () => {
      methods.reset(DEFAULT_VALUES);
    },
  });

  const handleSubmit = (values: ContactFormValues) => {
    if (!values.subject) return;

    mutate({
      fullName: values.fullName,
      phone: values.phone,
      subject: String(values.subject.id),
      body: values.body,
    });
  };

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
        maxLength={11}
      />
      <RField
        name="subject"
        label="موضوع پیام"
        placeholder="موضوع درخواستت را انتخاب کن"
        Component={Combobox}
        items={CONTACT_SUBJECTS}
        validate={validators.required}
      />
      <RField
        name="body"
        Component={TextAreaInput}
        label="توضیحات"
        placeholder="چطور می‌توانیم کمکت کنیم؟"
        validate={validators.required}
      />
      <Button className="w-full" type="submit" isPending={isPending}>
        ارسال‌پیام
      </Button>
    </RForm>
  );
};

export default ContactFormFields;
