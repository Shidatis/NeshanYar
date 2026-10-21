"use client";

import SignUpForm from "@/modules/auth/signUp/SignUpForm";
import type { ISignUpStep } from "@/modules/auth/signUp/types";
import { StepTransition } from "@/modules/auth/StepTransition";
import { useCallback, useState } from "react";
import { useForm } from "react-hook-form";
import RForm from "st/components/Form/RForm";
import { SendApi } from "st/constants/api";
import { useApiMutation } from "st/hooks/useApi";
import { applyAuthResponse, type AuthApiResponse } from "st/store/user";

const SignUpPage = () => {
  const methods = useForm<any>({
    defaultValues: {
      acceptTerms: false,
    },
  });
  const [step, setStep] = useState<ISignUpStep>("step1");

  

  const { mutate: SendingOtp, isPending: isSendingOtp } = useApiMutation({
    url: SendApi.registerOtp,
    successMessage: "کد تایید ارسال شد",
    successVariant: "info",
    onSuccess: () => setStep("otp"),
  });
  const { mutate: registerVerify, isPending: isRegistering } =
    useApiMutation<AuthApiResponse>({
      url: SendApi.registerVerify,
      successMessage: "ثبت‌نام انجام شد، خوش آمدید",
      successVariant: "info",
      onSuccess: (data) => {
        applyAuthResponse(data);
      },
    });

  const handleResend = useCallback(() => {
    const values = methods.getValues();
    SendingOtp({
      fullName: values?.fullName,
      phone: values?.phone,
      companyName: values?.companyName,
      acceptTerms: values?.acceptTerms,
    });
  }, [methods, SendingOtp]);

  const handleBack = useCallback(() => {
    setStep("step1");
    methods.setValue("otpCode", "");
  }, [methods]);

  const handleSubmit = useCallback(
    (values: Record<string, unknown>) => {
      if (step === "step1") {
        SendingOtp({
          fullName: values?.fullName,
          phone: values?.phone,
          companyName: values?.companyName,
          acceptedTerms: values?.acceptedTerms,
        });
        return;
      }
      if (step === "otp") {
        registerVerify({
          phone: values?.phone,
          code: values?.otpCode,
        });
      }
    },
    [SendingOtp, registerVerify, step],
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
      <StepTransition stepKey={step}>
        <SignUpForm
          step={step}
          handleResend={handleResend}
          handleBack={handleBack}
          isPending={isSendingOtp || isRegistering}
        />
      </StepTransition>
    </RForm>
  );
};

export default SignUpPage;
