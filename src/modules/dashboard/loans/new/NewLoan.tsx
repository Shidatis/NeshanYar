"use client";
import { LOAN_STEPS } from "@/constants/constants";
import { IconArrowLeft, IconWalletMoney } from "icons";
import { useRouter } from "next/navigation";
import Button from "st/components/Button";
import Stepper from "st/components/stepper/Stepper";
import Authentication from "../components/steps/Authentication";
import Plan from "../components/steps/Plan";
import { useState } from "react";
import CustomerInformation from "../components/steps/CustomerInformation";
import Documents from "../components/steps/Documents";
import Verification from "../components/steps/Verification";

type Step = (typeof LOAN_STEPS)[number]["id"];

const NewLoan = () => {
  const [step, setStep] = useState<Step>("documents");
  const router = useRouter();
  return (
    <div className="px-16x py-32x sm:py-16x gap-24x  md:gap-16x flex flex-col">
      <div className="p-16x shadow-sm md:hidden">
        <Button
          iconLeft={<IconArrowLeft width={24} height={24} />}
          onPress={() => router.back()}
          color="ghost"
          className="w-full"
        >
          بازگشت
        </Button>
      </div>
      <div className="gap-16x flex flex-col">
        <div className="gap-8x flex flex-col">
          <div className="gap-8x flex flex-row items-center">
            <IconWalletMoney />
            <h5 className="heading-b5">اعطای وام جدید</h5>
          </div>
          <p className="body-base">
            اطلاعات مشتری،مبلغ و شرایط بازپرداخت را ثبت کرده و وام جدید را ایجاد
            کنید.
          </p>
        </div>
        <Button
          iconLeft={<IconArrowLeft width={24} height={24} />}
          onPress={() => router.back()}
          color="ghost"
          className="hidden w-fit md:block"
        >
          بازگشت
        </Button>
      </div>
      <Stepper
        currentStep={
          (LOAN_STEPS.findIndex((s) => s.id === step) + 1) as unknown as number
        }
        steps={LOAN_STEPS}
      />
      <div className="py-32x md:py-24x lg:py-32x flex w-full items-center justify-center">
        {step === "authentication" && (
          <Authentication onSuccess={() => setStep("plan")} />
        )}
        {step === "plan" && (
          <Plan
            onNext={() => setStep("personal-information")}
            onPrevious={() => setStep("authentication")}
          />
        )}
        {step === "personal-information" && (
          <CustomerInformation
            onNext={() => setStep("documents")}
            onPrevious={() => setStep("plan")}
          />
        )}
        {step === "documents" && (
          <Documents
            onNext={() => setStep("credit-verification")}
            onPrevious={() => setStep("personal-information")}
          />
        )}
        {step === "credit-verification" && (
          <Verification onPrevious={() => setStep("documents")} />
        )}
      </div>
    </div>
  );
};

export default NewLoan;
