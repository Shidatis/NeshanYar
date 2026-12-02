import React, { useState } from "react";
import { useForm } from "react-hook-form";
import RForm from "st/components/Form/RForm";
import LoanStepShell from "../LoanStepShell";
import Button from "st/components/Button";
import RField from "st/components/Form/RField";
import TextInput from "st/components/Form/TextInput";
import { multiplyValidator } from "st/utils/utils";
import { validators } from "st/constants/validators";
import FaqItem from "st/components/Accordion/FaqItem";
import ComboboxData from "st/components/Form/ComboboxData";
import { GetApi } from "st/constants/api";
import Combobox from "st/components/Form/Combobox/Combobox";
import LoadingSpinner from "st/components/LoadingSpinner";
import { formatNumber } from "st/utils/parser";
import { persianMonths } from "st/constants/constants";

type CustomerInformationForm = {
  fullName: string;
  fatherName: string;
  idCode: string;
  cityOfIdIssuance: string;
  postalCode: string;
  job: string;
  workshopAddress: string;
  livingAddress: string;
  dayOfBirth: number;
  monthOfBirth: string;
  yearOfBirth: number;
};
const mockConditions = ["داشتن رتبه اعتباری A/B", "تاییدی سریع"];
const CustomerInformation = ({
  onNext,
  onPrevious,
}: {
  onNext: () => void;
  onPrevious: () => void;
}) => {
  const handleSubmit = async (data: CustomerInformationForm) => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    onNext();
  };
  const methods = useForm<CustomerInformationForm>();
  //   const handleSubmit = (data: AuthenticationForm) => {};
  return (
    <RForm
      methods={methods}
      onSubmit={handleSubmit}
      className="gap-24x flex w-full flex-col md:w-[655px]"
    >
      <LoanStepShell
        title="مشخصات مشتری"
        footer={
          <div className="gap-16x border-border-subtle pt-16x flex flex-col border-t sm:flex-row-reverse sm:items-center sm:justify-between">
            <Button type="submit">مرحله بعد</Button>
            <Button
              type="button"
              color="ghost"
              variant="outlined"
              onPress={onPrevious}
            >
              مرحله قبل
            </Button>
          </div>
        }
      >
        <div className="gap-16x grid grid-cols-1 md:grid-cols-2">
          <RField
            name="fullName"
            label="نام و نام خانوادگی"
            Component={TextInput}
            placeholder="مثال: محمد رضایی"
            hasStar
            starColor="default"
            validate={multiplyValidator([
              validators.required,
              validators.fullName,
            ])}
          />
          <RField
            name="fatherName"
            label="نام پدر"
            Component={TextInput}
            placeholder="مثال: علی رضایی"
            hasStar
            starColor="default"
            validate={multiplyValidator([
              validators.required,
              validators.minChar(3),
            ])}
          />
          <RField
            name="idCode"
            label="شماره شناسنامه"
            Component={TextInput}
            placeholder="شماره شناسنامه معتبر را وارد کنید"
            hasStar
            starColor="default"
            validate={validators.required}
          />
          <RField
            name="cityOfIdIssuance"
            label="شهر صدور شناسنامه"
            Component={TextInput}
            placeholder="شهر صدور شناسنامه معتبر را وارد کنید"
            hasStar
            starColor="default"
            validate={validators.required}
          />
          <RField
            name="postalCode"
            label="کد پستی"
            Component={TextInput}
            placeholder="کد پستی معتبر را وارد کنید"
            hasStar
            starColor="default"
            validate={multiplyValidator([
              validators.required,
              validators.postalCode,
            ])}
          />
          <RField
            name="job"
            label="شغل"
            Component={TextInput}
            placeholder="عنوان شغلی را وارد کنید"
            hasStar
            starColor="default"
            validate={validators.required}
          />
          <RField
            name="workshopAddress"
            label="آدرس محل فعالیت"
            Component={TextInput}
            placeholder="آدرس معتبر را وارد کنید"
            hasStar
            starColor="default"
            validate={multiplyValidator([
              validators.required,
              validators.minChar(10),
            ])}
            className="md:col-span-2"
          />
          <RField
            name="livingAddress"
            label="آدرس محل سکونت"
            Component={TextInput}
            placeholder="آدرس معتبر را وارد کنید"
            hasStar
            starColor="default"
            validate={multiplyValidator([
              validators.required,
              validators.minChar(10),
            ])}
            className="md:col-span-2"
          />
          <div className="gap-16x grid grid-cols-1 md:col-span-2 md:grid-cols-3">
            <RField
              name="dayOfBirth"
              label="روز تولد"
              Component={Combobox}
              items={Array.from({ length: 31 }, (_, index) => ({
                id: String(index + 1),
                label: String(index + 1),
              }))}
              placeholder="روز تولد را انتخاب کنید"
              hasStar
              starColor="default"
              validate={validators.required}
            />
            <RField
              name="monthOfBirth"
              label="ماه تولد"
              Component={Combobox}
              items={persianMonths.map((month) => ({
                id: month,
                label: month,
              }))}
              placeholder="ماه تولد را انتخاب کنید"
              hasStar
              starColor="default"
              validate={validators.required}
            />
            <RField
              name="yearOfBirth"
              label="سال تولد"
              Component={TextInput}
              placeholder="سال تولد را وارد کنید"
              hasStar
              starColor="default"
              number
              hasSeparator={false}
              validate={validators.required}
            />
          </div>
        </div>
      </LoanStepShell>
    </RForm>
  );
};

export default CustomerInformation;
