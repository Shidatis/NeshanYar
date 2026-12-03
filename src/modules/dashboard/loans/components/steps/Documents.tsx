"use client";
import { LOAN_PLAN_CONDITIONS } from "@/modules/dashboard/loans/new/loanPlanConditions";
import {
  NEW_LOAN_STEP_FIELDS,
  type NewLoanForm,
} from "@/modules/dashboard/loans/new/newLoan.types";
import { useFormContext } from "react-hook-form";
import Button from "st/components/Button";
import FaqItem from "st/components/Accordion/FaqItem";
import RField from "st/components/Form/RField";
import { validators } from "st/constants/validators";
import LoanDocumentsUpload from "../LoanDocumentsUpload";
import LoanStepShell from "../LoanStepShell";

const Documents = ({
  onNext,
  onPrevious,
}: {
  onNext: () => void;
  onPrevious: () => void;
}) => {
  const { trigger } = useFormContext<NewLoanForm>();

  const handleNext = async () => {
    const isValid = await trigger([...NEW_LOAN_STEP_FIELDS.documents]);
    if (isValid) onNext();
  };

  return (
    <div className="gap-24x flex w-full flex-col md:w-163.75">
      <LoanStepShell
        title="مدارک"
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
        <p className="body-base text-font-neutral">
          مدارک مورد نیاز مربوط به طرح انتخاب شده را بارگذاری کنید.
        </p>

        <FaqItem
          title="مشاهده مدارک مورد نیاز طرح انتخاب شده"
          variant="primary"
          className=" rounded-8r!"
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
        <RField
          name="documents"
          label="بارگذاری فایل"
          Component={LoanDocumentsUpload}
          acceptedFileTypes={["image/png", "image/jpeg", "application/zip"]}
          maxCount={10}
          validate={validators.required}
        />
      </LoanStepShell>
    </div>
  );
};

export default Documents;
