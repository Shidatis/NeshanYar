"use client";

import SignUpForm from "@/modules/auth/signUp/SignUpForm";
import type { ISignUpStep } from "@/modules/auth/signUp/types";
import { useCallback, useState } from "react";
import { useForm } from "react-hook-form";
import RForm from "st/components/Form/RForm";

const SignUpPage = () => {
  const methods = useForm<any>({
    defaultValues: {
      acceptTerms: false,
    },
  });
  const [step, setStep] = useState<ISignUpStep>("step1");

  const handleResend = useCallback(() => {
    // OTP resend API will be wired later
  }, []);

  const handleBack = useCallback(() => {
    setStep("step1");
    methods.setValue("otpCode", "");
  }, [methods]);

  const handleSubmit = useCallback(
    (_values: Record<string, unknown>) => {
      if (step === "step1") {
        setStep("otp");
        return;
      }
      // sign-up verify API will be wired later
    },
    [step],
  );

  return (
    <RForm
      methods={methods}
      onSubmit={handleSubmit}
      className="gap-32x flex flex-col"
    >
      <div className="gap-4x flex flex-col text-center">
        <h5 className="heading-5">ثبت‌نام</h5>
        <p className="body-base">به نشانیار خوش آمدید.</p>
      </div>
      <SignUpForm
        step={step}
        handleResend={handleResend}
        handleBack={handleBack}
      />
    </RForm>
  );
};

export default SignUpPage;
