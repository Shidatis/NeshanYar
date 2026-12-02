"use client";
import { LOAN_STEPS } from "@/constants/constants";
import { IconArrowLeft, IconWalletMoney } from "icons";
import { useRouter } from "next/navigation";
import Button from "st/components/Button";
import Stepper from "st/components/stepper/Stepper";
const NewLoan = () => {
  const router = useRouter();
  return (
    <div className="py-32x sm:py-16x gap-32x  md:gap-16x flex flex-col">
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
      <Stepper currentStep={4} steps={LOAN_STEPS} />
    </div>
  );
};

export default NewLoan;
