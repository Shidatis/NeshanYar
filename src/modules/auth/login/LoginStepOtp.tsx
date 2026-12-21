"use client";

import { IconPhone } from "icons";
import Link from "next/link";
import Button from "st/components/Button";
import RField from "st/components/Form/RField";
import TextInput from "st/components/Form/TextInput";
import OtpInput from "st/components/otp/OtpInput";
import { validators } from "st/constants/validators";
import { multiplyValidator } from "st/utils/utils";

const LoginStepOtp = ({
  handleResend,
  handleBack,
  isPendingVerify,
}: {
  handleResend: VoidFunction;
  handleBack: VoidFunction;
  isPendingVerify?: boolean;
}) => {
  return (
    <>
      <div className="gap-16x flex flex-col">
        <RField
          name="phone"
          label="شماره تماس"
          Component={TextInput}
          number
          hasSeparator={false}
          placeholder="شماره تماس خود را وارد کنید."
          Left={<IconPhone className="text-font-neutral" color="" />}
          validate={multiplyValidator([
            validators.required,
            validators.mobileNumber,
          ])}
          isDisabled
        />

        <div className="gap-8x flex flex-col">
          <RField
            name="otpCode"
            Component={OtpInput}
            label="کد یکبار مصرف"
            length={5}
            framed
            handleResend={handleResend}
            validate={validators.required}
          />
        </div>
      </div>

      <div className="gap-8x flex flex-col">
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
            isPending={isPendingVerify}
          >
            وارد شوید
          </Button>
        </div>
        <div className="gap-8x flex flex-col justify-between sm:flex-row">
          <p className="body-base text-font-neutral">
            رمز عبور خود را فراموش کرده‌اید؟
          </p>
          <Link
            className="body-base text-font-brand underline-offset-4 hover:underline"
            href="/forget-password"
          >
            بازیابی رمز عبور
          </Link>
        </div>
      </div>
    </>
  );
};

export default LoginStepOtp;
