"use client";

import SignUpForm from "@/modules/auth/signUp/SignUpForm";
import type { ISignUpStep } from "@/modules/auth/signUp/types";
import { StepTransition } from "@/modules/auth/StepTransition";
import Link from "next/link";
import { useCallback, useState } from "react";
import { useForm } from "react-hook-form";
import Button from "st/components/Button";
import RForm from "st/components/Form/RForm";
import { SendApi } from "st/constants/api";
import { AUTH_CONFIG } from "st/constants/auth";
import { AllTab } from "st/constants/tabular";
import { useWebOtp } from "st/hooks/otpWebhook";
import { useApiMutation } from "st/hooks/useApi";
import { applyAuthResponse, type AuthApiResponse } from "st/store/user";

const SignUpDisabled = () => (
  <div className="gap-32x flex flex-col">
    <div className="gap-4x flex flex-col text-center">
      <h5 className="heading-5">ثبت‌نام موقتاً غیرفعال است</h5>
      <p className="body-base">
        در حال حاضر امکان ثبت‌نام جدید وجود ندارد. اگر حساب دارید، وارد شوید.
      </p>
    </div>
    <Link href={AllTab.login.link} className="w-full">
      <Button shape="rounded" className="w-full">
        ورود به حساب
      </Button>
    </Link>
  </div>
);

const buildRegisterOtpPayload = (values: Record<string, any>) => ({
  fullName: values?.fullName,
  phone: values?.phone,
  companyName: values?.companyName,
  provinceId: values?.province?.id,
  cityId: values?.city?.id,
  address: " ",
  acceptedTerms: values?.acceptedTerms,
  ...(values?.job ? { job: values.job } : {}),
});

const SignUpEnabled = () => {
  const methods = useForm<any>({
    defaultValues: {
      province: null,
      city: null,
      job: null,
      acceptedTerms: false,
    },
  });
  const { listen, cancel } = useWebOtp(methods.setValue);
  const [step, setStep] = useState<ISignUpStep>("step1");

  const { mutate: SendingOtp, isPending: isSendingOtp } = useApiMutation({
    url: SendApi.registerOtp,
    successMessage: "کد تایید ارسال شد",
    successVariant: "info",
    onError: cancel,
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
    listen();
    SendingOtp(buildRegisterOtpPayload(values));
  }, [listen, methods, SendingOtp]);

  const handleBack = useCallback(() => {
    cancel();
    setStep("step1");
    methods.setValue("otpCode", "");
  }, [cancel, methods]);

  const handleSubmit = useCallback(
    (values: Record<string, unknown>) => {
      if (step === "step1") {
        listen();
        SendingOtp(buildRegisterOtpPayload(values));
        return;
      }
      if (step === "otp") {
        cancel();
        registerVerify({
          phone: values?.phone,
          code: values?.otpCode,
        });
      }
    },
    [cancel, listen, SendingOtp, registerVerify, step],
  );

  return (
    <RForm
      methods={methods}
      onSubmit={handleSubmit}
      className="gap-32x flex flex-col"
    >
      <div className="gap-4x flex flex-col text-center">
        <h5 className="heading-5">ثبت‌نام</h5>
        <p className="body-base">به تابلویار خوش آمدید.</p>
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

const SignUpPage = () => {
  if (!AUTH_CONFIG.signupEnabled) {
    return <SignUpDisabled />;
  }

  return <SignUpEnabled />;
};

export default SignUpPage;
