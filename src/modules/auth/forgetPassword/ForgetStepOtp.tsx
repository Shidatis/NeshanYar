"use client";

import Button from "st/components/Button";
import RField from "st/components/Form/RField";
import OtpInput from "st/components/otp/OtpInput";
import { validators } from "st/constants/validators";

const ForgetStepOtp = ({
  handleResend,
  handleBack,
  isPending,
}: {
  handleResend: VoidFunction;
  handleBack: VoidFunction;
  isPending?: boolean;
}) => {
  return (
    <>
      <RField
        name="otpCode"
        Component={OtpInput}
        label="کد یکبار مصرف"
        length={5}
        framed
        handleResend={handleResend}
        validate={validators.required}
      />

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
          تأیید کد
        </Button>
      </div>
    </>
  );
};

export default ForgetStepOtp;
