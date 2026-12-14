"use client";
import { LOAN_STEPS } from "@/constants/constants";
import type { LoanManagementDetailResponse } from "@/modules/admin/loans/details/loanManagementDetail.types";
import { IconArrowLeft, IconWalletMoney } from "icons";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import Button from "st/components/Button";
import Stepper from "st/components/stepper/Stepper";
import Authentication from "../components/steps/Authentication";
import CustomerInformation from "../components/steps/CustomerInformation";
import Documents from "../components/steps/Documents";
import Plan from "../components/steps/Plan";
import Verification from "../components/steps/Verification";
import {
  getNewLoanDefaultValues,
  toLoanDocumentsPayload,
  type LoanDocumentsPayload,
  type NewLoanForm,
  type NewLoanStep,
} from "./newLoan.types";
import { isNewLoanStep, toResumedNewLoanForm } from "./resumeLoan";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import { GetApi, SendApi } from "st/constants/api";

const NewLoan = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const customerIdFromUrl = searchParams.get("customerId");
  const loanIdFromUrl = searchParams.get("loanId");
  const stepFromUrl = searchParams.get("step");

  const initialStep: NewLoanStep = (() => {
    if (isNewLoanStep(stepFromUrl)) return stepFromUrl;
    if (loanIdFromUrl) return "plan";
    return "authentication";
  })();

  const [step, setStep] = useState<NewLoanStep>(initialStep);
  const [isSubmittingDocuments, setIsSubmittingDocuments] = useState(false);
  /** Snapshot of loanId on first mount — resume-from-list only. */
  const [resumeLoanId] = useState(() => loanIdFromUrl);
  const hydratedLoanIdRef = useRef<string | null>(null);

  const defaultValues = useMemo(
    () => ({
      ...getNewLoanDefaultValues(customerIdFromUrl),
      loanId: loanIdFromUrl,
    }),
    [customerIdFromUrl, loanIdFromUrl],
  );

  const methods = useForm<NewLoanForm>({ defaultValues });

  const { data: loanDetailResponse } =
    useApiQuery<LoanManagementDetailResponse>({
      url: resumeLoanId ? GetApi.loanDetail.url(resumeLoanId) : "",
      queryKey: resumeLoanId
        ? GetApi.loanDetail.key(resumeLoanId)
        : ["/loans/detail"],
      hasToast: false,
      queryOptions: { enabled: Boolean(resumeLoanId) },
    });

  useEffect(() => {
    const detail = loanDetailResponse?.data;
    if (!detail?.id || !resumeLoanId) return;
    if (hydratedLoanIdRef.current === detail.id) return;
    hydratedLoanIdRef.current = detail.id;
    methods.reset(toResumedNewLoanForm(detail));
  }, [loanDetailResponse, methods, resumeLoanId]);

  const syncWizardUrl = useCallback(
    (nextStep: NewLoanStep, loanId?: string | null) => {
      const params = new URLSearchParams(searchParams.toString());
      const nextLoanId = loanId ?? methods.getValues("loanId") ?? loanIdFromUrl;

      if (nextLoanId) params.set("loanId", nextLoanId);
      else params.delete("loanId");

      params.set("step", nextStep);
      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    },
    [loanIdFromUrl, methods, pathname, router, searchParams],
  );

  const goToStep = useCallback(
    (nextStep: NewLoanStep, loanId?: string | null) => {
      setStep(nextStep);
      syncWizardUrl(nextStep, loanId);
    },
    [syncWizardUrl],
  );

  const uploadDocumentsMutation = useApiMutation<unknown, LoanDocumentsPayload>(
    {
      url: SendApi.loanDocuments(""),
      method: "PATCH",
      invalidateQueries: [GetApi.loans.key],
      hasSuccessToast: false,
    },
  );

  const submitLoanMutation = useApiMutation<unknown, Record<string, never>>({
    url: SendApi.loanSubmit(""),
    method: "POST",
    invalidateQueries: [GetApi.loans.key],
    hasSuccessToast: false,
  });

  const handleDocumentsSubmit = async () => {
    const loanId = methods.getValues("loanId");
    if (!loanId) return;

    const documents = methods.getValues("documents") ?? [];

    setIsSubmittingDocuments(true);
    try {
      if (documents.length > 0) {
        await uploadDocumentsMutation.mutateAsync({
          body: toLoanDocumentsPayload(documents),
          url: SendApi.loanDocuments(loanId),
        });
      }
      await submitLoanMutation.mutateAsync({
        body: {},
        url: SendApi.loanSubmit(loanId),
      });
      goToStep("credit-verification", loanId);
    } catch {
      // toast از useApiMutation
    } finally {
      setIsSubmittingDocuments(false);
    }
  };

  return (
    <div className="px-16x py-32x sm:py-16x gap-24x md:gap-16x flex flex-col">
      <div className="p-16x -mx-16x shadow-sm md:hidden">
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
      <FormProvider {...methods}>
        <div className="py-32x md:py-24x lg:py-32x flex w-full items-center justify-center">
          {step === "authentication" && (
            <Authentication
              lockedCustomerId={customerIdFromUrl}
              onSuccess={() => {
                goToStep("plan", methods.getValues("loanId"));
              }}
            />
          )}
          {step === "plan" && (
            <Plan
              onNext={() => goToStep("personal-information")}
              onPrevious={() => goToStep("authentication")}
            />
          )}
          {step === "personal-information" && (
            <CustomerInformation
              onNext={() => goToStep("documents")}
              onPrevious={() => goToStep("plan")}
            />
          )}
          {step === "documents" && (
            <Documents
              onNext={() => void handleDocumentsSubmit()}
              onPrevious={() => goToStep("personal-information")}
              isSubmitting={isSubmittingDocuments}
            />
          )}
          {step === "credit-verification" && (
            <Verification onPrevious={() => goToStep("documents")} />
          )}
        </div>
      </FormProvider>
    </div>
  );
};

export default NewLoan;
