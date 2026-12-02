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
import { IconHourglass } from "icons";

type VerificationForm = {
  planId: string;
  amountAsking: number;
  numberOfInstallments: number;
  installmentMonthStep: number;
};
const mockConditions = ["داشتن رتبه اعتباری A/B", "تاییدی سریع"];
const Verification = ({
  //   onNext,
  onPrevious,
}: {
  //   onNext: () => void;
  onPrevious: () => void;
}) => {
  const [result, setResult] = useState<"idle" | "calculating" | "success">(
    "idle",
  );

  const handleSubmit = async (data: VerificationForm) => {
    setResult("success");
  };
  const methods = useForm<VerificationForm>();
  //   const handleSubmit = (data: AuthenticationForm) => {};
  return (
    <RForm
      methods={methods}
      onSubmit={handleSubmit}
      className="gap-24x flex flex-col md:w-[655px]"
    >
      <LoanStepShell
        title="اعتبارسنجی"
        footer={
          <div className="gap-16x border-border-subtle pt-16x flex flex-col border-t sm:flex-row-reverse sm:items-center sm:justify-between">
            <Button color="error" onPress={() => console.log("canceled")}>
              لغو اعتبارسنجی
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
        <div className="gap-16x flex flex-col">
          <div className="p-8x rounded-8r bg-surface-infoSubtle flex w-fit items-center justify-center">
            <IconHourglass width={32} height={32} />
          </div>
          <div className="gap-8x flex flex-col">
            <h5 className="heading-b5 text-font-default">
              در حال اعتبارسنجی شرایط وام شما هستیم.
            </h5>
            <p className="body-base text-font-default">
              تیم تابلویار در حال بررسی اطلاعات شماست. لطفاً تا پایان اعتبارسنجی
              صبر کنید؛ نتیجه از همین بخش به شما اعلام خواهد شد.
            </p>
          </div>
          <div className="p-12x rounded-10r bg-surface accentSubtle border-border-accent border">
            <p className="body-base text-font-accent">
              همچنین در نظر داشته باشید در صورت نیاز به دریافت کد تایید
              کارشناسان تابلویار با مشتری ثبت شده به شماره تماس +۹۸۹۱۱۲۳۴۵۶۷
              برای این وام درخواستی تماس خواهند گرفت. نمایید.
            </p>
          </div>
        </div>
      </LoanStepShell>
    </RForm>
  );
};

export default Verification;
