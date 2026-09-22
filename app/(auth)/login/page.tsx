"use client";

import LoginStep1 from "@/modules/auth/login/LoginStep1";
import LoginStepOtp from "@/modules/auth/login/LoginStepOtp";
import type { ILoginStep, ILoginType } from "@/modules/auth/login/types";
import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import RForm from "st/components/Form/RForm";
import RSegmentedTabs from "st/components/Tab/RSegmentedTabs";

const LoginPage = () => {
  const methods = useForm();
  const [loginType, setLoginType] = useState<ILoginType>("otp");
  const [step, setStep] = useState<ILoginStep>("step1");

  const handleLoginTypeChange = useCallback(
    (key: ILoginType) => {
      setLoginType(key);
      setStep("step1");
      methods.setValue("otpCode", "");
    },
    [methods],
  );

  const handleResend = useCallback(() => {
    // OTP resend API will be wired later
  }, []);

  const handleSubmit = useCallback(
    (_values: Record<string, unknown>) => {
      if (step === "step1" && loginType === "otp") {
        setStep("otp-2");
        return;
      }
      // password login / OTP verify APIs will be wired later
    },
    [loginType, step],
  );

  const renderComponent = useMemo(() => {
    if (step === "otp-2") {
      return (
        <LoginStepOtp
          handleResend={handleResend}
          handleBack={() => {
            setStep("step1");
            methods.setValue("otpCode", "");
          }}
        />
      );
    }

    return <LoginStep1 loginType={loginType} />;
  }, [handleResend, loginType, methods, step]);

  return (
    <RForm
      methods={methods}
      onSubmit={handleSubmit}
      className="gap-32x flex flex-col"
    >
      <div className="gap-4x flex flex-col text-center">
        <h5 className="heading-5">ورود به پلتفرم</h5>
        <p className="body-base">به نشانیار خوش آمدید.</p>
      </div>
      <RSegmentedTabs
        ariaLabel="نوع ورود"
        value={loginType}
        onSelectChange={(key) => handleLoginTypeChange(key as ILoginType)}
        items={[
          { id: "otp", label: "ورود با کد یکبار مصرف" },
          { id: "password", label: "ورود با رمز عبور" },
        ]}
      />
      {renderComponent}
      <Link
        href="/sign-up"
        className="body-Mbase text-center underline-offset-4 hover:underline "
      >
        ثبت‌نام در پلتفرم
      </Link>
    </RForm>
  );
};

export default LoginPage;
