"use client";

import LoginStep1 from "@/modules/auth/login/LoginStep1";
import LoginStepOtp from "@/modules/auth/login/LoginStepOtp";
import {
  saveLoginType,
  useLoginType,
} from "@/modules/auth/login/loginTypeStorage";
import type { ILoginStep, ILoginType } from "@/modules/auth/login/types";
import { StepTransition } from "@/modules/auth/StepTransition";
import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import RForm from "st/components/Form/RForm";
import RSegmentedTabs from "st/components/Tab/RSegmentedTabs";
import { SendApi } from "st/constants/api";
import { AUTH_CONFIG } from "st/constants/auth";
import { useWebOtp } from "st/hooks/otpWebhook";
import { useApiMutation } from "st/hooks/useApi";
import { applyAuthResponse, type AuthApiResponse } from "st/store/user";

const LoginPage = () => {
  const methods = useForm();
  const loginType = useLoginType();
  const { listen, cancel } = useWebOtp(methods.setValue);
  const [step, setStep] = useState<ILoginStep>("step1");

  const handleLoginTypeChange = useCallback(
    (key: ILoginType) => {
      saveLoginType(key);
      cancel();
      setStep("step1");
      methods.setValue("otpCode", "");
    },
    [cancel, methods],
  );

  const { mutate: loginOtp, isPending: isSendingOtp } = useApiMutation({
    url: SendApi.loginOtp,
    successMessage: "کد تایید ارسال شد",
    successVariant: "info",
    onError: cancel,
    onSuccess: () => setStep("otp-2"),
  });

  const { mutate: loginVerify, isPending: isVerifyingOtp } =
    useApiMutation<AuthApiResponse>({
      url: SendApi.loginVerify,
      successMessage: "خوش آمدید",
      successVariant: "info",
      onSuccess: (data) => {
        applyAuthResponse(data);
      },
    });

  const { mutate: loginPassword, isPending: isLoggingInPassword } =
    useApiMutation<AuthApiResponse>({
      url: SendApi.loginPassword,
      successMessage: "خوش آمدید",
      successVariant: "info",
      onSuccess: (data) => {
        applyAuthResponse(data);
      },
    });

  const handleResend = useCallback(() => {
    listen();
    loginOtp({
      phone: methods.getValues("phone"),
    });
  }, [listen, loginOtp, methods]);

  const handleSubmit = useCallback(
    (values: Record<string, unknown>) => {
      if (step === "otp-2") {
        cancel();
        loginVerify({
          phone: values?.phone,
          code: values?.otpCode,
        });
        return;
      }

      if (loginType === "otp") {
        listen();
        loginOtp({ phone: values?.phone });
        return;
      }

      loginPassword({
        phone: values?.phone,
        password: values?.password,
      });
    },
    [cancel, listen, loginOtp, loginPassword, loginType, loginVerify, step],
  );

  const renderComponent = useMemo(() => {
    if (step === "otp-2") {
      return (
        <LoginStepOtp
          handleResend={handleResend}
          handleBack={() => {
            cancel();
            setStep("step1");
            methods.setValue("otpCode", "");
          }}
          isPendingVerify={isVerifyingOtp || isSendingOtp}
        />
      );
    }

    return (
      <LoginStep1
        loginType={loginType}
        isPending={isSendingOtp || isLoggingInPassword}
      />
    );
  }, [
    cancel,
    handleResend,
    isLoggingInPassword,
    isSendingOtp,
    isVerifyingOtp,
    loginType,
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
        <h5 className="heading-5">ورود به پلتفرم</h5>
        <p className="body-base">به تابلویار خوش آمدید.</p>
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
      <StepTransition stepKey={`${loginType}-${step}`}>
        {renderComponent}
      </StepTransition>
      {AUTH_CONFIG.signupEnabled ? (
        <Link
          href="/sign-up"
          className="body-Mbase text-center underline-offset-4 hover:underline "
        >
          ثبت‌نام در پلتفرم
        </Link>
      ) : null}
    </RForm>
  );
};

export default LoginPage;
