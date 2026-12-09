"use client";

import { useForm } from "react-hook-form";
import Button from "st/components/Button";
import PasswordInput from "st/components/Form/PasswordInput";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import { SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { useApiMutation } from "st/hooks/useApi";
import { multiplyValidator } from "st/utils/utils";
import type { ChangePasswordBody } from "./accountSecurity.types";

const DEFAULT_VALUES: ChangePasswordBody = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

const confirmNewPassword = (
  confirmPassword: string,
  values: ChangePasswordBody,
) => {
  if (!confirmPassword) return;
  if (confirmPassword !== values.newPassword) return "رمز ها یکسان نیستند";
};

const ChangePasswordForm = () => {
  const methods = useForm<ChangePasswordBody>({
    defaultValues: DEFAULT_VALUES,
  });

  const { mutate: changePassword, isPending } = useApiMutation<
    unknown,
    ChangePasswordBody
  >({
    url: SendApi.changePassword,
    method: "PATCH",
    successMessage: "رمز عبور با موفقیت تغییر کرد",
    onSuccess: () => methods.reset(DEFAULT_VALUES),
  });

  return (
    <section className="border-border-subtle rounded-12r p-16x md:p-24x gap-24x bg-surface-defaultWhite flex w-full flex-col border">
      <div className="gap-8x flex flex-col">
        <h3 className="heading-b6">رمز عبور</h3>
        <p className="body-base text-font-neutral">
          برای حفظ امنیت حساب، از رمز عبوری قوی استفاده کن و آن را به‌صورت
          دوره‌ای تغییر بده.
        </p>
      </div>

      <RForm
        methods={methods}
        onSubmit={(values) => changePassword(values)}
        className="gap-16x flex w-full flex-col lg:flex-row lg:items-end lg:justify-between "
      >
        <div className="gap-16x grid w-full grid-cols-1 md:grid-cols-3">
          <RField
            name="currentPassword"
            label="رمز عبور فعلی"
            Component={PasswordInput}
            placeholder="رمز عبور فعلی را وارد کنید"
          />
          <RField
            name="newPassword"
            label="رمز عبور جدید"
            Component={PasswordInput}
            placeholder="رمز عبور جدید را وارد کنید"
            validate={multiplyValidator([
              validators.required,
              validators.password,
            ])}
          />
          <RField
            name="confirmPassword"
            label="تکرار رمز عبور جدید"
            Component={PasswordInput}
            placeholder="رمز عبور جدید را تکرار کنید"
            validate={multiplyValidator([
              validators.required,
              confirmNewPassword,
            ])}
          />
        </div>
        <Button
          type="submit"
          isPending={isPending}
          className="w-full md:w-fit md:self-end"
        >
          تغییر رمز عبور
        </Button>
      </RForm>
      <div className="p-16x bg-surface-accentSubtle rounded-12r text-font-accent body-base">
        <p className="text-font-accent heading-5 text-center">
          ! در صورت نداشتن رمز عبور فعلی، خالی بگذارید.
        </p>
      </div>
    </section>
  );
};

export default ChangePasswordForm;
