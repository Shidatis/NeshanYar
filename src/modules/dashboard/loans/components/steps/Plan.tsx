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

type PlanForm = {
  planId: string;
  amountAsking: number;
  numberOfInstallments: number;
  installmentMonthStep: number;
};
const mockConditions = ["داشتن رتبه اعتباری A/B", "تاییدی سریع"];
const Plan = ({
  onNext,
  onPrevious,
}: {
  onNext: () => void;
  onPrevious: () => void;
}) => {
  const [result, setResult] = useState<"idle" | "calculating" | "success">(
    "idle",
  );

  const handleSubmit = async (data: PlanForm) => {
    setResult("success");
  };
  const methods = useForm<PlanForm>();
  //   const handleSubmit = (data: AuthenticationForm) => {};
  return (
    <RForm
      methods={methods}
      onSubmit={handleSubmit}
      className="gap-24x flex flex-col md:w-[655px]"
    >
      <LoanStepShell
        title="انتخاب طرح"
        footer={
          <div className="gap-16x border-border-subtle pt-16x flex flex-col border-t sm:flex-row-reverse sm:items-center sm:justify-between">
            <Button onPress={onNext}>مرحله بعد</Button>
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
        <FaqItem title="شرایط طرح" variant="primary" className=" rounded-8r!">
          <div className="gap-4x flex flex-col">
            {mockConditions.map((condition, index) => (
              <div className="gap-4x flex items-center" key={index}>
                <span className="text-font-default">✔</span>
                <p className="body-base text-font-neutral">{condition}</p>
              </div>
            ))}
          </div>
        </FaqItem>
        <div className="gap-16x flex flex-col">
          {/* <ComboboxData
            url={GetApi.customers.url}
            queryKey={GetApi.customers.key}
            fetchFirst
          >
            <RField
              Component={ComboboxData}
              name="planId"
              label="طرح اقساطی"
              placeholder="یک طراح را انتخاب کنید"
              validate={multiplyValidator([validators.required])}
            />
          </ComboboxData> */}
          <RField
            name="amountAsking"
            label="مبلغ درخواستی"
            Component={TextInput}
            number
            hasSeparator
            Left={<p className="body-base text-font-neutral">تومان</p>}
            validate={multiplyValidator([validators.required])}
          />
          <div className="gap-16x grid grid-cols-1 md:grid-cols-2">
            <RField
              name="numberOfInstallments"
              label="تعداد اقساط"
              Component={Combobox}
              items={[
                { id: "6", label: "6" },
                { id: "12", label: "12" },
                { id: "24", label: "24" },
                { id: "36", label: "36" },
              ]}
              placeholder="تعداد اقساط را انتخاب کنید"
              validate={multiplyValidator([validators.required])}
            />
            <RField
              name="installmentMonthStep"
              label="فاصله اقساط (ماه)"
              Component={TextInput}
              number
              hasSeparator
              Left={<p className="body-base text-font-neutral">ماه</p>}
              validate={multiplyValidator([validators.required])}
            />
          </div>
        </div>
        <Button type="submit" variant="outlined">
          محاسبه اقساط
        </Button>
        {result === "calculating" && (
          <div className="gap-16x p-12x rounded-8r bg-surface-subtle flex flex-row items-center">
            <LoadingSpinner color="brand" fullPage={false} />
            <p className="body-base">
              در حال محاسبه اقساط هستیم ... <br />
              لطفاً چند لحظه صبر کنید تا مبلغ و برنامه بازپرداخت محاسبه شود.
            </p>
          </div>
        )}
        {result === "success" && (
          <div className="gap-16x bg-surface-defaultWhite border-border-subtle rounded-12r p-16x flex flex-col">
            <InstallmentCalculationResult
              title="مبلغ درخواستی"
              value={10000000}
              postfix="ریال"
            />
            <InstallmentCalculationResult
              title="تعداد اقساط/چک"
              value={12}
              postfix="عدد"
            />
            <InstallmentCalculationResult
              title="مبلغ هر قسط"
              value={19106028}
              postfix="ریال"
            />
            <InstallmentCalculationResult
              title="مبلغ پرداخت نهایی"
              value={1}
              postfix="ریال"
            />
            <InstallmentCalculationResult
              title="اعتبار"
              value={162706621}
              postfix="ریال"
            />
          </div>
        )}
      </LoanStepShell>
    </RForm>
  );
};

export default Plan;

function InstallmentCalculationResult({
  title,
  value,
  postfix,
}: {
  title: string;
  value: number;
  postfix: string;
}) {
  return (
    <div className="flex flex-row items-center justify-between">
      <p className="body-base text-font-neutral">{title}</p>
      <p className="body-base text-font-default gap-4x flex flex-row items-center">
        <span>{formatNumber(value)}</span> {postfix}
      </p>
    </div>
  );
}
