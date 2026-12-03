"use client";
import { LOAN_PLAN_CONDITIONS } from "@/modules/dashboard/loans/new/loanPlanConditions";
import {
  NEW_LOAN_STEP_FIELDS,
  type NewLoanForm,
} from "@/modules/dashboard/loans/new/newLoan.types";
import { useFormContext, useWatch } from "react-hook-form";
import Button from "st/components/Button";
import FaqItem from "st/components/Accordion/FaqItem";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import ComboboxData from "st/components/Form/ComboboxData";
import RField from "st/components/Form/RField";
import TextInput from "st/components/Form/TextInput";
import { GetApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { multiplyValidator } from "st/utils/utils";
import LoanStepShell from "../LoanStepShell";

const Plan = ({
  onNext,
  onPrevious,
}: {
  onNext: () => void;
  onPrevious: () => void;
}) => {
  const { trigger, getValues } = useFormContext<NewLoanForm>();
  const planId = useWatch<NewLoanForm, "planId">({ name: "planId" });
  const hasPlan = planId != null && planId !== "";

  const handleNext = async () => {
    const isValid = await trigger([...NEW_LOAN_STEP_FIELDS.plan]);
    if (isValid) onNext();
  };

  return (
    <div className="gap-24x flex w-full flex-col md:w-163.75">
      <LoanStepShell
        title="انتخاب طرح"
        footer={
          <div className="gap-16x border-border-subtle pt-16x flex flex-col border-t sm:flex-row-reverse sm:items-center sm:justify-between">
            <Button type="button" onPress={() => void handleNext()}>
              مرحله بعد
            </Button>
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
        <FaqItem
          title="شرایط طرح"
          variant="primary"
          className=" rounded-8r!"
          isDisabled={!hasPlan}
        >
          <div className="gap-4x flex flex-col">
            {LOAN_PLAN_CONDITIONS.map((condition, index) => (
              <div className="gap-4x flex items-center" key={index}>
                <span className="text-font-default">✔</span>
                <p className="body-base text-font-neutral">{condition}</p>
              </div>
            ))}
          </div>
        </FaqItem>
        <div className="gap-16x flex flex-col">
          <ComboboxData
            url={GetApi.loanPlans.url}
            queryKey={GetApi.loanPlans.key}
            fetchFirst
            datakey="data"
            key="id"
            transformData={(data) =>
              data.map((item) => ({
                id: item.id,
                label: item.title,
              }))
            }
          >
            <RField
              Component={ComboboxById}
              name="planId"
              label="طرح اقساطی"
              placeholder="یک طراح را انتخاب کنید"
              validate={multiplyValidator([validators.required])}
            />
          </ComboboxData>
          <RField
            name="requestedAmountToman"
            label="مبلغ درخواستی"
            Component={TextInput}
            number
            hasSeparator
            Left={<p className="body-base text-font-neutral">تومان</p>}
            validate={multiplyValidator([validators.required])}
            isDisabled={!hasPlan}
          />
          <div className="gap-16x grid grid-cols-1 md:grid-cols-2">
            <RField
              name="installmentCount"
              label="تعداد اقساط"
              Component={ComboboxById}
              items={[
                { id: "3", label: "3" },
                { id: "6", label: "6" },
                { id: "9", label: "9" },
                { id: "12", label: "12" },
              ]}
              placeholder="تعداد اقساط را انتخاب کنید"
              validate={multiplyValidator([validators.required])}
              isDisabled={!hasPlan}
              onChange={() => {
                const step = getValues("installmentIntervalMonths");
                if (step != null && step !== "") {
                  void trigger("installmentIntervalMonths");
                }
              }}
            />
            <RField
              name="installmentIntervalMonths"
              label="فاصله اقساط (ماه)"
              Component={TextInput}
              number
              hasSeparator
              Left={<p className="body-base text-font-neutral">ماه</p>}
              validate={multiplyValidator([
                validators.required,
                validators.dividesInstallmentCount,
              ])}
              isDisabled={!hasPlan}
            />
          </div>
        </div>
      </LoanStepShell>
    </div>
  );
};

export default Plan;
