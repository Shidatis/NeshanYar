"use client";
import type { NewLoanForm } from "@/modules/dashboard/loans/new/newLoan.types";
import { IconHourglass } from "icons";
import { useWatch } from "react-hook-form";
import Button from "st/components/Button";
import LoanStepShell from "../LoanStepShell";

const Verification = ({ onPrevious }: { onPrevious: () => void }) => {
  const mobile = useWatch<NewLoanForm, "mobile">({ name: "mobile" });

  return (
    <div className="gap-24x flex w-full flex-col md:w-163.75">
      <LoanStepShell
        title="اعتبارسنجی"
        footer={
          <div className="gap-16x border-border-subtle pt-16x flex flex-col border-t sm:flex-row-reverse sm:items-center sm:justify-between">
            <Button isDisabled>مرحله بعد </Button>
            <div className="gap-16x flex items-center">
              <Button
                type="button"
                color="ghost"
                variant="outlined"
                onPress={onPrevious}
              >
                مرحله قبل
              </Button>
              <Button color="error" onPress={() => undefined}>
                لغو اعتبارسنجی
              </Button>
            </div>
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
              کارشناسان تابلویار با مشتری ثبت شده به شماره تماس{" "}
              <span dir="ltr">{mobile || "—"}</span> برای این وام درخواستی تماس
              خواهند گرفت.
            </p>
          </div>
        </div>
      </LoanStepShell>
    </div>
  );
};

export default Verification;
