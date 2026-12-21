"use client";

import Link from "next/link";
import { useFormContext, useWatch } from "react-hook-form";
import Button from "st/components/Button";
import Checkbox from "st/components/Form/Checkbox";
import Combobox from "st/components/Form/Combobox/Combobox";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import ComboboxData from "st/components/Form/ComboboxData";
import RField from "st/components/Form/RField";
import TextInput from "st/components/Form/TextInput";
import OtpInput from "st/components/otp/OtpInput";
import { GetApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { multiplyValidator } from "st/utils/utils";
import type { ISignUpStep } from "./types";

export const SIGNUP_JOBS = [
  { id: "تابلوساز", label: "تابلوساز" },
  { id: "نصاب", label: "نصاب" },
  { id: "چاپ و تبلیغات", label: "چاپ و تبلیغات" },
  { id: "طراح", label: "طراح" },
];

const SignUpForm = ({
  step,
  handleResend,
  handleBack,
  isPending,
}: {
  step: ISignUpStep;
  handleResend: VoidFunction;
  handleBack: VoidFunction;
  isPending?: boolean;
}) => {
  const showOtp = step === "otp";
  const { setValue } = useFormContext();
  const provinceId = useWatch({ name: "province" })?.id;

  return (
    <>
      <div className="gap-16x flex flex-col">
        <RField
          name="fullName"
          label="نام و نام‌خانوادگی"
          Component={TextInput}
          placeholder="مثال: علی رضایی"
          isDisabled={showOtp}
          validate={multiplyValidator([
            validators.required,
            validators.fullName,
          ])}
        />

        <div className="gap-16x flex flex-col sm:flex-row">
          <RField
            name="phone"
            label="شماره تماس"
            Component={TextInput}
            number
            hasSeparator={false}
            className="flex-1"
            placeholder="شماره تماس خود را وارد کنید."
            isDisabled={showOtp}
            validate={multiplyValidator([
              validators.required,
              validators.mobileNumber,
            ])}
          />
          <RField
            name="companyName"
            label="نام کسب‌وکار / شرکت"
            Component={TextInput}
            className="flex-1"
            placeholder="مثال: تابلوسازی آریا"
            isDisabled={showOtp}
            // validate={validators.required}
          />
        </div>

        <div className="gap-16x flex flex-col sm:flex-row">
          <ComboboxData
            url={GetApi.provinces.url}
            queryKey={GetApi.provinces.key}
            datakey="data"
          >
            <RField
              name="province"
              label="استان"
              Component={Combobox}
              className="flex-1"
              canSearch
              isDisabled={showOtp}
              onChange={() => setValue("city", null)}
              validate={validators.required}
            />
          </ComboboxData>
          <ComboboxData
            url={GetApi.cities.url}
            queryKey={GetApi.cities.key}
            datakey="data"
            params={{ provinceId }}
          >
            <RField
              name="city"
              label="شهر"
              Component={Combobox}
              className="flex-1"
              canSearch
              isDisabled={showOtp || !provinceId}
              validate={validators.required}
            />
          </ComboboxData>
        </div>

        <RField
          name="job"
          label="شغل"
          Component={ComboboxById}
          items={SIGNUP_JOBS}
          isDisabled={showOtp}
        />

        {showOtp ? (
          <RField
            name="otpCode"
            Component={OtpInput}
            label="کد یکبار مصرف"
            length={5}
            framed
            handleResend={handleResend}
            validate={validators.required}
          />
        ) : null}

        <RField
          name="acceptedTerms"
          label="با قوانین استفاده و حریم خصوصی موافقم."
          Component={Checkbox}
          validate={validators.required2(
            "پذیرش قوانین استفاده و حریم خصوصی الزامی است",
            true,
          )}
          showError
        />
      </div>

      {showOtp ? (
        <div className="gap-8x flex w-full">
          <Button
            type="button"
            color="ghost"
            shape="default"
            className="flex-1"
            onPress={handleBack}
          >
            تغییر شماره‌همراه
          </Button>
          <Button
            type="submit"
            color="primary"
            shape="default"
            className="flex-1"
            isPending={isPending}
          >
            ثبت‌نام
          </Button>
        </div>
      ) : (
        <Button className="w-full" type="submit" isPending={isPending}>
          دریافت کد یکبار مصرف
        </Button>
      )}

      <Link
        href="/login"
        className="body-Mbase text-center underline-offset-4 hover:underline"
      >
        وارد شوید
      </Link>
    </>
  );
};

export default SignUpForm;
