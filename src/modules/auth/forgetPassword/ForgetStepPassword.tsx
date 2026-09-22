"use client";

import Button from "st/components/Button";
import PasswordInput from "st/components/Form/PasswordInput";
import RField from "st/components/Form/RField";
import { validators } from "st/constants/validators";
import { multiplyValidator } from "st/utils/utils";

const ForgetStepPassword = ({
  handleBack,
  isPending,
}: {
  handleBack: VoidFunction;
  isPending?: boolean;
}) => {
  return (
    <>
      <div className="gap-16x flex flex-col">
        <RField
          name="password"
          Component={PasswordInput}
          label="رمز عبور جدید"
          placeholder="رمز عبور خود را وارد کنید."
          validate={multiplyValidator([
            validators.required,
            validators.password,
          ])}
        />
        <RField
          name="rePassword"
          Component={PasswordInput}
          label="تکرار رمز عبور"
          placeholder="رمز عبور را تکرار کنید."
          validate={multiplyValidator([
            validators.required,
            validators.confirmPassword,
          ])}
        />
      </div>

      <div className="gap-8x flex w-full">
        <Button
          type="button"
          color="ghost"
          shape="default"
          className="flex-1"
          onPress={handleBack}
        >
          لغو و بازگشت
        </Button>
        <Button
          type="submit"
          color="primary"
          shape="default"
          className="flex-1"
          isPending={isPending}
        >
          تغییر رمز عبور
        </Button>
      </div>
    </>
  );
};

export default ForgetStepPassword;
