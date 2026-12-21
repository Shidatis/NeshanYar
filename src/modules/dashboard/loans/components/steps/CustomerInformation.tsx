"use client";
import {
  NEW_LOAN_STEP_FIELDS,
  toUpdateLoanPersonalPayload,
  type NewLoanForm,
  type UpdateLoanPersonalPayload,
} from "@/modules/dashboard/loans/new/newLoan.types";
import { useFormContext, useWatch } from "react-hook-form";
import Button from "st/components/Button";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import RField from "st/components/Form/RField";
import TextInput from "st/components/Form/TextInput";
import { persianMonths } from "st/constants/constants";
import { SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { useApiMutation } from "st/hooks/useApi";
import { multiplyValidator } from "st/utils/utils";
import LoanStepShell from "../LoanStepShell";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";

const CustomerInformation = ({
  onNext,
  onPrevious,
}: {
  onNext: () => void;
  onPrevious: () => void;
}) => {
  const { trigger, getValues } = useFormContext<NewLoanForm>();
  const { canOperate } = usePlanAccess();
  const canWriteLoans = canOperate("loans");
  const loanId = useWatch<NewLoanForm, "loanId">({ name: "loanId" });

  const { mutate: savePersonal, isPending: isSaving } = useApiMutation<
    unknown,
    UpdateLoanPersonalPayload
  >({
    url: SendApi.loanPersonal(loanId ?? ""),
    method: "PATCH",
    hasSuccessToast: false,
    onSuccess: () => {
      onNext();
    },
  });

  const handleNext = async () => {
    const isValid = await trigger([
      ...NEW_LOAN_STEP_FIELDS["personal-information"],
    ]);
    if (!isValid) return;

    const values = getValues();
    if (!values.loanId) return;

    savePersonal(
      toUpdateLoanPersonalPayload(values),
      SendApi.loanPersonal(values.loanId),
    );
  };

  return (
    <div className="gap-24x flex w-full flex-col md:w-163.75">
      <LoanStepShell
        title="مشخصات مشتری"
        footer={
          <div className="gap-16x border-border-subtle pt-16x flex flex-col border-t sm:flex-row-reverse sm:items-center sm:justify-between">
            <Button
              type="button"
              isPending={isSaving}
              planLocked={!canWriteLoans} planFeature="loans" isDisabled={canWriteLoans && (isSaving)}
              onPress={() => void handleNext()}
            >
              مرحله بعد
            </Button>
            <Button
              type="button"
              color="ghost"
              variant="outlined"
              isDisabled={isSaving}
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
            name="identityNumber"
            label="شماره شناسنامه"
            Component={TextInput}
            placeholder="شماره شناسنامه معتبر را وارد کنید"
            hasStar
            starColor="default"
            validate={validators.required}
          />
          <RField
            name="identityIssueCity"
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
            name="workAddress"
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
            name="homeAddress"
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
              name="birthDay"
              label="روز تولد"
              Component={ComboboxById}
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
              name="birthMonth"
              label="ماه تولد"
              Component={ComboboxById}
              items={persianMonths.map((month, index) => ({
                id: String(index + 1),
                label: month,
              }))}
              placeholder="ماه تولد را انتخاب کنید"
              hasStar
              starColor="default"
              validate={validators.required}
            />
            <RField
              name="birthYear"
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
    </div>
  );
};

export default CustomerInformation;
