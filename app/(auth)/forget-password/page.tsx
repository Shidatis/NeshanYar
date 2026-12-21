"use client";

import ForgetStep1 from "@/modules/auth/forgetPassword/ForgetStep1";
import ForgetStepOtp from "@/modules/auth/forgetPassword/ForgetStepOtp";
import ForgetStepPassword from "@/modules/auth/forgetPassword/ForgetStepPassword";
import type { IForgetStep } from "@/modules/auth/forgetPassword/types";
import { StepTransition } from "@/modules/auth/StepTransition";
import { useRouter } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import RForm from "st/components/Form/RForm";
import { SendApi } from "st/constants/api";
import { useWebOtp } from "st/hooks/otpWebhook";
import { useApiMutation } from "st/hooks/useApi";

const ForgetPasswordPage = () => {
  const methods = useForm();
  const router = useRouter();
  const { listen, cancel } = useWebOtp(methods.setValue);
  const [step, setStep] = useState<IForgetStep>("step1");

  const { mutate: requestOtp, isPending: isRequestingOtp } = useApiMutation({
    url: SendApi.forgetPasswordOtp,
    successMessage: "کد تایید ارسال شد",
    successVariant: "info",
    onError: cancel,
    onSuccess: () => setStep("otp"),
  });

  const { mutate: verifyOtp, isPending: isVerifyingOtp } = useApiMutation({
    url: SendApi.verifyPasswordOtp,
    successMessage: "کد تایید شد؛ رمز عبور جدید را وارد کنید",
    successVariant: "info",
    onSuccess: () => setStep("password"),
  });

  const { mutate: resetPassword, isPending: isResetting } = useApiMutation({
    url: SendApi.resetForgetPassword,
    onSuccess: () => router.push("/login"),
    successMessage: "رمز عبور با موفقیت تغییر کرد",
  });

  const handleResend = useCallback(() => {
    listen();
    requestOtp({
      phone: methods.getValues("phone"),
    });
  }, [listen, methods, requestOtp]);

  const handleSubmit = useCallback(
    (values: Record<string, unknown>) => {
      if (step === "step1") {
        listen();
        requestOtp({
          phone: values?.phone,
        });
        return;
      }

      if (step === "otp") {
        cancel();
        verifyOtp({
          phone: values?.phone,
          code: values?.otpCode,
        });
        return;
      }

      resetPassword({
        newPassword: values?.password,
        confirmPassword: values?.rePassword,
      });
    },
    [cancel, listen, requestOtp, resetPassword, step, verifyOtp],
  );

  const renderComponent = useMemo(() => {
    if (step === "otp") {
      return (
        <ForgetStepOtp
          handleResend={handleResend}
          handleBack={() => {
            cancel();
            setStep("step1");
            methods.setValue("otpCode", "");
          }}
          isPending={isRequestingOtp || isVerifyingOtp}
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
          isPending={isResetting}
        />
      );
    }

    return <ForgetStep1 isPending={isRequestingOtp} />;
  }, [
    cancel,
    handleResend,
    isRequestingOtp,
    isResetting,
    isVerifyingOtp,
    methods,
    step,
  ]);

  return (
    <RForm
      methods={methods}
      onSubmit={handleSubmit}
      className="gap-32x flex flex-col"
    >
      <div className="gap-4x flex flex-col text-center">
        <h5 className="heading-5">فراموشی رمز عبور</h5>
        <p className="body-base">به تابلویار خوش آمدید.</p>
      </div>
      <StepTransition stepKey={step}>{renderComponent}</StepTransition>
    </RForm>
  );
};

export default ForgetPasswordPage;
