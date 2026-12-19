"use client";

import { LOAN_STEPS } from "@/constants/constants";
import type { LoanManagementDetailData } from "@/modules/admin/loans/details/loanManagementDetail.types";
import Verification from "@/modules/dashboard/loans/components/steps/Verification";
import { isLoanUnderReview } from "@/modules/dashboard/loans/loanStatus";
import { IconArrowLeft, IconWalletMoney } from "icons";
import { useRouter } from "next/navigation";
import Button from "st/components/Button";
import { useListContainer } from "st/components/ListContainer";
import LoadingSpinner from "st/components/LoadingSpinner";
import { ConfirmationModal } from "st/components/Modal";
import Stepper from "st/components/stepper/Stepper";
import { GetApi, SendApi } from "st/constants/api";
import { useModalRef } from "st/hooks/ModalRef";
import { useApiMutation } from "st/hooks/useApi";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";
import { useNotifyPlanLock } from "@/modules/dashboard/subscription/planLockNotice";

const RESULT_STEP_INDEX =
  LOAN_STEPS.findIndex((s) => s.id === "credit-verification") + 1;

const LoanResult = () => {
  const router = useRouter();
  const cancelLoanRef = useModalRef();
  const { data, isLoading } = useListContainer();
  const loanData = data?.data as LoanManagementDetailData | undefined;
  const loanId = loanData?.id;
  const { canOperate } = usePlanAccess();
  const canWriteLoans = canOperate("loans");
  const notifyPlanLock = useNotifyPlanLock();

  const { mutate: cancelLoan, isPending: isCancelPending } = useApiMutation<
    unknown,
    Record<string, never>
  >({
    url: SendApi.loanCancel(loanId ?? ""),
    method: "POST",
    invalidateQueries: [GetApi.loans.key, GetApi.loanDetail.key(loanId ?? "")],
    onSuccess: () => {
      cancelLoanRef.current?.close();
      router.push("/dashboard/loans");
    },
  });

  const handleConfirmCancel = () => {
    if (!loanId) return;
    cancelLoan({}, SendApi.loanCancel(loanId));
  };

  if (isLoading) return <LoadingSpinner />;

  return (
    <>
      <div className="px-16x py-32x sm:py-16x gap-24x md:gap-16x flex flex-col">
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
        <div className="gap-16x flex flex-col lg:flex-row lg:items-center lg:justify-between">
          <div className="gap-8x flex flex-col">
            <div className="gap-8x flex flex-row items-center">
              <IconWalletMoney />
              <h5 className="heading-b5">نتیجه درخواست وام</h5>
            </div>
            <p className="body-base">
              وضعیت اعتبارسنجی و نتیجه پرونده وام را از این بخش پیگیری کنید.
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
          currentStep={RESULT_STEP_INDEX as unknown as number}
          steps={LOAN_STEPS}
        />
        <div className="py-32x md:py-24x lg:py-32x flex w-full items-center justify-center">
          <Verification
            mode="result"
            mobile={loanData?.mobile}
            status={loanData?.status}
            isCancelPending={isCancelPending}
            onCancel={
              isLoanUnderReview(loanData?.status) && loanId
                ? () => {
                    if (!canWriteLoans) {
                      notifyPlanLock?.("loans");
                      return;
                    }
                    cancelLoanRef.current?.open();
                  }
                : undefined
            }
          />
        </div>
      </div>
      <ConfirmationModal
        ref={cancelLoanRef}
        title="شما در حال لغو اعتبارسنجی وام هستید."
        description="در صورت تایید اطلاعات وارد شده در تمام مراحل از بین رفته و برای ثبت درخواست جدید باید از ابتدا مسیر را طی کنید. از انجام این عملیات اطمینان حاصل کنید."
        confirmButtonText="تایید لغو"
        cancelButtonText="انصراف"
        isSubmiting={isCancelPending}
        handleSubmit={handleConfirmCancel}
      />
    </>
  );
};

export default LoanResult;
