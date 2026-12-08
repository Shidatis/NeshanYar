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
    <section className="border-border-subtle rounded-12r p-16x md:p-24x gap-24x flex w-full flex-col border bg-surface-defaultWhite">
      <div className="gap-8x flex flex-col">
        <h3 className="heading-b6">تغییر رمز عبور</h3>
        <p className="body-base text-font-neutral">
          برای امنیت حساب، رمز عبور خود را به‌صورت دوره‌ای به‌روزرسانی کنید.
        </p>
      </div>

      <RForm
        methods={methods}
        onSubmit={(values) => changePassword(values)}
        className="gap-16x flex w-full flex-col"
      >
        <div className="gap-16x grid grid-cols-1 md:grid-cols-3">
          <RField
            name="currentPassword"
            label="رمز عبور فعلی"
            Component={PasswordInput}
            placeholder="رمز عبور فعلی را وارد کنید"
            validate={validators.required}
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
          className="w-full md:w-auto md:self-start"
        >
          تغییر رمز عبور
        </Button>
      </RForm>
    </section>
  );
};

export default ChangePasswordForm;
