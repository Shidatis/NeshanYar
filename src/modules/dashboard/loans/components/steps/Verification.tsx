"use client";
import type { NewLoanForm } from "@/modules/dashboard/loans/new/newLoan.types";
import {
  isLoanUnderReview,
  normalizeLoanStatus,
  type LoanStatus,
} from "@/modules/dashboard/loans/loanStatus";
import { IconCheck, IconClose, IconHourglass } from "icons";
import { useWatch } from "react-hook-form";
import Button from "st/components/Button";
import LoanStepShell from "../LoanStepShell";
import { cn } from "st/utils/utils";

type VerificationProps = {
  onPrevious?: () => void;
  onCancel?: () => void;
  isCancelPending?: boolean;
  mode?: "wizard" | "result";
  mobile?: string;
  status?: LoanStatus | string;
};

const resultContent = (status?: LoanStatus | string) => {
  switch (normalizeLoanStatus(status)) {
    case "approved":
      return {
        icon: <IconCheck width={32} height={32} />,
        iconClassName: "bg-surface-successSubtle text-font-success",
        title: "اعتبارسنجی شما با موفقیت انجام شد.",
        description:
          "شرایط دریافت وام شما تأیید شده است. کارشناسان ما برای هماهنگی با شما تماس خواهند گرفت.",
      };
    case "rejected":
      return {
        icon: <IconClose width={32} height={32} />,
        iconClassName: "bg-surface-errorSubtle text-font-error",
        title: "شرایط دریافت وام تأیید نشد!",
        description:
          "پس از بررسی اطلاعات، در حال حاضر شرایط لازم برای دریافت این وام را ندارید. می‌توانید جزئیات نتیجه و دلیل عدم تأیید را در همین بخش مشاهده کنید.",
      };
    case "disbursed":
      return {
        icon: <IconCheck width={32} height={32} />,
        iconClassName: "bg-surface-successSubtle text-font-success",
        title: "وام دریافت شده است.",
        description:
          "مبلغ تسهیلات پرداخت شده و پرونده در وضعیت دریافت‌شده قرار دارد.",
      };
    case "under_review":
    default:
      return {
        icon: <IconHourglass width={32} height={32} />,
        iconClassName: "bg-surface-infoSubtle text-font-info",
        title: "در حال اعتبارسنجی شرایط وام شما هستیم.",
        description:
          "تیم تابلویار در حال بررسی اطلاعات شماست. لطفاً تا پایان اعتبارسنجی صبر کنید؛ نتیجه از همین بخش به شما اعلام خواهد شد.",
      };
  }
};

type VerificationBodyProps = {
  mobile?: string;
  status?: LoanStatus | string;
  isResult: boolean;
  onPrevious?: () => void;
  onCancel?: () => void;
  isCancelPending?: boolean;
};

const VerificationBody = ({
  mobile,
  status,
  isResult,
  onPrevious,
  onCancel,
  isCancelPending,
}: VerificationBodyProps) => {
  const normalizedStatus = normalizeLoanStatus(
    isResult ? status : "under_review",
  );
  const content = resultContent(normalizedStatus);
  const showCancel = !isResult || isLoanUnderReview(status);
  const showWizardNav = !isResult;

  return (
    <div className="gap-24x flex w-full flex-col md:w-163.75">
      <LoanStepShell
        title="اعتبارسنجی"
        footer={
          showCancel || showWizardNav ? (
            <div className="gap-16x border-border-subtle pt-16x flex flex-col border-t sm:flex-row-reverse sm:items-center sm:justify-between">
              {showWizardNav ? (
                <Button isDisabled>مرحله بعد </Button>
              ) : (
                <span className="hidden sm:block" />
              )}
              <div className="gap-16x flex items-center">
                {showWizardNav ? (
                  <Button
                    type="button"
                    color="ghost"
                    variant="outlined"
                    onPress={onPrevious}
                  >
                    مرحله قبل
                  </Button>
                ) : null}
                {showCancel ? (
                  <Button
                    color="error"
                    onPress={onCancel}
                    isPending={isCancelPending}
                  >
                    لغو اعتبارسنجی
                  </Button>
                ) : null}
              </div>
            </div>
          ) : undefined
        }
      >
        <div className="gap-16x flex flex-col">
          <div
            className={`p-8x rounded-8r flex w-fit items-center justify-center ${content.iconClassName}`}
          >
            {content.icon}
          </div>
          <div className="gap-8x flex flex-col">
            <h5
              className={cn(
                "heading-b5 text-font-default",
                normalizedStatus === "rejected" && "text-font-error",
                normalizedStatus === "approved" && "text-font-success",
                normalizedStatus === "disbursed" && "text-font-info",
              )}
            >
              {content.title}
            </h5>
            <p
              className={cn(
                "body-base text-font-default",
                normalizedStatus === "rejected" && "text-font-error",
                normalizedStatus === "approved" && "text-font-success",
                normalizedStatus === "disbursed" && "text-font-info",
              )}
            >
              {content.description}
            </p>
          </div>
          {(!isResult || isLoanUnderReview(status)) && (
            <div className="p-12x rounded-10r bg-surface-accentSubtle border-border-accent border">
              <p className="body-base text-font-accent">
                ،همچنین در نظر داشته باشید در صورت نیاز به دریافت کد تایید
                کارشناسان تابلویار با مشتری ثبت شده به شماره تماس{" "}
                <span dir="ltr">{mobile || "—"}</span> برای این وام درخواستی
                تماس خواهند گرفت.
              </p>
            </div>
          )}
        </div>
      </LoanStepShell>
    </div>
  );
};

const VerificationWizard = ({
  onPrevious,
  onCancel,
  isCancelPending,
}: {
  onPrevious?: () => void;
  onCancel?: () => void;
  isCancelPending?: boolean;
}) => {
  const mobile = useWatch<NewLoanForm, "mobile">({ name: "mobile" });

  return (
    <VerificationBody
      mobile={mobile}
      isResult={false}
      onPrevious={onPrevious}
      onCancel={onCancel}
      isCancelPending={isCancelPending}
    />
  );
};

const Verification = ({
  onPrevious,
  onCancel,
  isCancelPending,
  mode = "wizard",
  mobile,
  status,
}: VerificationProps) => {
  if (mode === "result") {
    return (
      <VerificationBody
        mobile={mobile}
        status={status}
        isResult
        onCancel={onCancel}
        isCancelPending={isCancelPending}
      />
    );
  }

  return (
    <VerificationWizard
      onPrevious={onPrevious}
      onCancel={onCancel}
      isCancelPending={isCancelPending}
    />
  );
};

export default Verification;
