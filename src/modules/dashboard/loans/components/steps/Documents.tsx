"use client";
import {
  NEW_LOAN_STEP_FIELDS,
  type LoanDocumentAttachment,
  type LoanPlansResponse,
  type NewLoanForm,
} from "@/modules/dashboard/loans/new/newLoan.types";
import { useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import Button from "st/components/Button";
import FaqItem from "st/components/Accordion/FaqItem";
import FileInput from "st/components/Form/FileUpload/FileInput";
import type { UploadedFileAttachment } from "st/components/Form/FileUpload/FileUploadProvider";
import { GetApi } from "st/constants/api";
import { useApiQuery } from "st/hooks/useApi";
import LoanStepShell from "../LoanStepShell";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";

const Documents = ({
  onNext,
  onPrevious,
  isSubmitting = false,
}: {
  onNext: () => void | Promise<void>;
  onPrevious: () => void;
  isSubmitting?: boolean;
}) => {
  const { trigger, setValue, getValues } = useFormContext<NewLoanForm>();
  const { canOperate } = usePlanAccess();
  const canWriteLoans = canOperate("loans");
  const [showErrors, setShowErrors] = useState(false);
  const planId = useWatch<NewLoanForm, "planId">({ name: "planId" });
  const documents = useWatch<NewLoanForm, "documents">({ name: "documents" });

  const { data: plansResponse } = useApiQuery<LoanPlansResponse>({
    url: GetApi.loanPlans.url,
    queryKey: GetApi.loanPlans.key,
    hasToast: false,
  });

  const selectedPlan = plansResponse?.data?.find(
    (plan) => String(plan.id) === String(planId),
  );
  const requiredDocuments = selectedPlan?.documents ?? [];

  const upsertDocument = (
    documentType: string,
    file: UploadedFileAttachment | null | undefined,
  ) => {
    const current = getValues("documents") ?? [];
    const rest = current.filter((item) => item.documentType !== documentType);
    const next: LoanDocumentAttachment[] = file
      ? [...rest, { ...file, documentType }]
      : rest;
    setValue("documents", next.length ? next : undefined, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  const handleNext = async () => {
    setShowErrors(true);
    const isValid = await trigger([...NEW_LOAN_STEP_FIELDS.documents]);
    const current = getValues("documents") ?? [];
    const hasAllRequired = requiredDocuments.every((documentType) =>
      current.some((item) => item.documentType === documentType),
    );
    if (!isValid || !hasAllRequired) return;
    await onNext();
  };

  return (
    <div className="gap-24x flex w-full flex-col md:w-163.75">
      <LoanStepShell
        title="مدارک"
        footer={
          <div className="gap-16x border-border-subtle pt-16x flex flex-col border-t sm:flex-row-reverse sm:items-center sm:justify-between">
            <Button
              type="button"
              isPending={isSubmitting}
              planLocked={!canWriteLoans} planFeature="loans" isDisabled={canWriteLoans && (isSubmitting)}
              onPress={() => void handleNext()}
            >
              مرحله بعد
            </Button>
            <Button
              type="button"
              color="ghost"
              variant="outlined"
              isDisabled={isSubmitting}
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
            {requiredDocuments.length > 0 ? (
              requiredDocuments.map((document, index) => (
                <div className="gap-4x flex items-center" key={index}>
                  <span className="text-font-default">✔</span>
                  <p className="body-base text-font-neutral">{document}</p>
                </div>
              ))
            ) : (
              <p className="body-base text-font-neutral">
                مدرکی برای این طرح تعریف نشده است.
              </p>
            )}
          </div>
        </FaqItem>

        {requiredDocuments.length > 0 ? (
          <div className="gap-16x grid grid-cols-1 md:grid-cols-2">
            {requiredDocuments.map((documentType) => {
              const current = documents?.find(
                (item) => item.documentType === documentType,
              );
              const isMissing = showErrors && !current;

              return (
                <FileInput
                  key={documentType}
                  label={documentType}
                  value={current ?? null}
                  onChange={(value) => {
                    if (
                      value &&
                      typeof value === "object" &&
                      !Array.isArray(value) &&
                      "url" in value
                    ) {
                      upsertDocument(documentType, value);
                      return;
                    }
                    upsertDocument(documentType, undefined);
                  }}
                  fullData
                  restType="product"
                  slug="/upload/file"
                  buttonText="بارگذاری فایل"
                  // placeholder="فایل مورد نظر خود را بارگذاری کنید"
                  acceptedFileTypes={[
                    "image/png",
                    "image/jpeg",
                    "application/pdf",
                    "application/zip",
                  ]}
                  showImage={false}
                  hasClear={Boolean(current)}
                  clearValue={() => upsertDocument(documentType, undefined)}
                  errorMessage={isMissing ? "این مدرک الزامی است" : undefined}
                  state={isMissing ? "error" : undefined}
                />
              );
            })}
          </div>
        ) : null}
      </LoanStepShell>
    </div>
  );
};

export default Documents;
