"use client";

import ForgetStep1 from "@/modules/auth/forgetPassword/ForgetStep1";
import ForgetStepOtp from "@/modules/auth/forgetPassword/ForgetStepOtp";
import ForgetStepPassword from "@/modules/auth/forgetPassword/ForgetStepPassword";
import type { IForgetStep } from "@/modules/auth/forgetPassword/types";
import { StepTransition } from "@/modules/auth/StepTransition";
import { useCallback, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import RForm from "st/components/Form/RForm";

const ForgetPasswordPage = () => {
  const methods = useForm();
  const [step, setStep] = useState<IForgetStep>("step1");

  const handleResend = useCallback(() => {
    // OTP resend API will be wired later
  }, []);

  const handleSubmit = useCallback(
    (_values: any) => {
      if (step === "step1") {
        setStep("otp");
        return;
      }
      if (step === "otp") {
        setStep("password");
        return;
      }
      // reset password API will be wired later
    },
    [step],
  );

  const renderComponent = useMemo(() => {
    if (step === "otp") {
      return (
        <ForgetStepOtp
          handleResend={handleResend}
          handleBack={() => {
            setStep("step1");
            methods.setValue("otpCode", "");
          }}
        />
      );
    }

    if (step === "password") {
      return (
        <ForgetStepPassword
          handleBack={() => {
            setStep("otp");
            methods.setValue("password", "");
            methods.setValue("rePassword", "");
          }}
        />
      );
    }

    return <ForgetStep1 />;
  }, [handleResend, methods, step]);

  return (
    <RForm
      methods={methods}
      onSubmit={handleSubmit}
      className="gap-32x flex flex-col"
    >
      <div className="gap-4x flex flex-col text-center">
        <h5 className="heading-5">فراموشی رمز عبور</h5>
        <p className="body-base">به نشانیار خوش آمدید.</p>
      </div>
      <StepTransition stepKey={step}>{renderComponent}</StepTransition>
    </RForm>
  );
};

export default ForgetPasswordPage;
