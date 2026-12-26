"use client";
import {
  NEW_LOAN_STEP_FIELDS,
  toUpdateLoanPlanPayload,
  unwrapLoanQuote,
  type LoanPlansResponse,
  type LoanQuote,
  type LoanQuotePayload,
  type LoanQuoteResponse,
  type NewLoanForm,
  type UpdateLoanPlanPayload,
} from "@/modules/dashboard/loans/new/newLoan.types";
import { useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import Button from "st/components/Button";
import FaqItem from "st/components/Accordion/FaqItem";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import ComboboxData from "st/components/Form/ComboboxData";
import RField from "st/components/Form/RField";
import TextInput from "st/components/Form/TextInput";
import Spinner from "st/components/Spinner";
import { GetApi, SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import { formatNumber } from "st/utils/parser";
import { multiplyValidator } from "st/utils/utils";
import LoanStepShell from "../LoanStepShell";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";

const getQuoteKey = ({
  planId,
  amountToman,
  installmentCount,
  installmentIntervalMonths,
}: {
  planId: unknown;
  amountToman: unknown;
  installmentCount: unknown;
  installmentIntervalMonths: unknown;
}) =>
  [
    String(planId ?? ""),
    String(amountToman ?? ""),
    String(installmentCount ?? ""),
    String(installmentIntervalMonths ?? ""),
  ].join(":");

const Plan = ({
  onNext,
  onPrevious,
}: {
  onNext: () => void;
  onPrevious: () => void;
}) => {
  const { trigger, getValues } = useFormContext<NewLoanForm>();
  const { canOperate } = usePlanAccess();
  const canWriteLoans = canOperate("loans");
  const [quoteResult, setQuoteResult] = useState<{
    key: string;
    data: LoanQuote;
  } | null>(null);
  const loanId = useWatch<NewLoanForm, "loanId">({ name: "loanId" });
  const planId = useWatch<NewLoanForm, "planId">({ name: "planId" });
  const requestedAmountToman = useWatch<NewLoanForm, "requestedAmountToman">({
    name: "requestedAmountToman",
  });
  const installmentCount = useWatch<NewLoanForm, "installmentCount">({
    name: "installmentCount",
  });
  const installmentIntervalMonths = useWatch<
    NewLoanForm,
    "installmentIntervalMonths"
  >({ name: "installmentIntervalMonths" });

  const { data: plansResponse } = useApiQuery<LoanPlansResponse>({
    url: GetApi.loanPlans.url,
    queryKey: GetApi.loanPlans.key,
    hasToast: false,
  });
  const selectedPlan = plansResponse?.data?.find(
    (plan) => String(plan.id) === String(planId),
  );

  const hasPlan = planId != null && planId !== "";
  const quoteKey = getQuoteKey({
    planId,
    amountToman: requestedAmountToman,
    installmentCount,
    installmentIntervalMonths,
  });
  const quote = quoteResult?.key === quoteKey ? quoteResult.data : null;

  const { mutate: quoteLoan, isPending: isQuoting } = useApiMutation<
    LoanQuoteResponse,
    LoanQuotePayload
  >({
    url: SendApi.loanQuote,
    method: "POST",
    hasSuccessToast: false,
    onSuccess: (response, variables) => {
      const data = unwrapLoanQuote(response);
      setQuoteResult({
        key: getQuoteKey(variables),
        data: {
          ...data,
          loanAmountToman: data.loanAmountToman ?? variables.amountToman,
          numberOfInstallments:
            data.numberOfInstallments ??
            variables.installmentCount / variables.installmentIntervalMonths,
        },
      });
    },
  });

  const { mutate: saveLoanPlan, isPending: isSavingPlan } = useApiMutation<
    unknown,
    UpdateLoanPlanPayload
  >({
    url: SendApi.loanPlan(loanId ?? ""),
    method: "PATCH",
    hasSuccessToast: false,
    onSuccess: () => {
      onNext();
    },
  });

  const handleNext = async () => {
    const isValid = await trigger([...NEW_LOAN_STEP_FIELDS.plan]);
    if (!isValid) return;

    const values = getValues();
    if (!values.loanId) return;

    saveLoanPlan(
      toUpdateLoanPlanPayload(values),
      SendApi.loanPlan(values.loanId),
    );
  };

  const handleQuote = async () => {
    const isValid = await trigger([...NEW_LOAN_STEP_FIELDS.plan]);
    if (!isValid) return;

    const values = getValues();
    quoteLoan({
      planId: String(values.planId),
      amountToman: Number(values.requestedAmountToman),
      installmentCount: Number(values.installmentCount),
      installmentIntervalMonths: Number(values.installmentIntervalMonths),
    });
  };

  const parsePlanConditions = (conditions: string) =>
    conditions
      .replace(/\r\n/g, "\n")
      .replace(/\r/g, "\n")
      .replace(/\s*rn(?=✔)/g, "\n")
      .split("\n")
      .map((line) => line.replace(/^✔\s*/, "").trim())
      .filter(Boolean);

  return (
    <div className="gap-24x flex w-full flex-col md:w-163.75">
      <LoanStepShell
        title="انتخاب طرح"
        footer={
          <div className="gap-16x border-border-subtle pt-16x flex flex-col border-t sm:flex-row-reverse sm:items-center sm:justify-between">
            <Button
              type="button"
              isPending={isSavingPlan}
              planLocked={!canWriteLoans}
              planFeature="loans"
              isDisabled={canWriteLoans && isSavingPlan}
              onPress={() => void handleNext()}
            >
              مرحله بعد
            </Button>
            <Button
              type="button"
              color="ghost"
              variant="outlined"
              isDisabled={isSavingPlan}
              onPress={onPrevious}
            >
              مرحله قبل
            </Button>
          </div>
        }
      >
        <div className="gap-16x flex flex-col">
          <ComboboxData
            url={GetApi.loanPlans.url}
            queryKey={GetApi.loanPlans.key}
            fetchFirst
            datakey="data"
            transformData={(data) =>
              data
                .filter(
                  (item) =>
                    !String(item.name ?? "").includes("به زودی") &&
                    !String(item.name ?? "").includes("بزودی"),
                )
                .map((item) => ({
                  ...item,
                  id: item.id,
                  label: item.name,
                }))
            }
          >
            <RField
              Component={ComboboxById}
              name="planId"
              label="طرح اقساطی"
              placeholder="یک طرح را انتخاب کنید"
              validate={multiplyValidator([validators.required])}
              onChange={() => {
                const step = getValues("installmentIntervalMonths");
                const amount = getValues("requestedAmountToman");
                if (step != null && step !== "") {
                  void trigger("installmentIntervalMonths");
                }
                if (amount != null && amount !== "") {
                  void trigger("requestedAmountToman");
                }
              }}
            />
          </ComboboxData>
          <div className="gap-16x grid grid-cols-2">
            {selectedPlan?.conditions && (
              <FaqItem
                title="شرایط طرح"
                variant="primary"
                className=" rounded-8r! h-fit"
                isDisabled={!hasPlan}
              >
                <div className="gap-4x flex flex-col">
                  {parsePlanConditions(selectedPlan?.conditions ?? "").map(
                    (condition, index) => (
                      <div className="gap-4x flex items-center" key={index}>
                        <span className="text-font-default">✔</span>
                        <p className="body-base text-font-neutral">
                          {condition}
                        </p>
                      </div>
                    ),
                  )}
                </div>
              </FaqItem>
            )}
            {selectedPlan?.documents && (
              <FaqItem
                title="مدارک مورد نیاز"
                variant="primary"
                className=" rounded-8r! h-fit"
                isDisabled={!hasPlan}
              >
                <div className="gap-4x flex flex-col">
                  {selectedPlan?.documents?.map((document, index) => (
                    <div className="gap-4x flex items-center" key={index}>
                      <span className="text-font-default">✔</span>
                      <p className="body-base text-font-neutral">{document}</p>
                    </div>
                  ))}
                </div>
              </FaqItem>
            )}
          </div>
          <RField
            name="requestedAmountToman"
            label="مبلغ درخواستی"
            Component={TextInput}
            number
            hasSeparator
            hasSub={!!selectedPlan}
            Left={<p className="body-base text-font-neutral">تومان</p>}
            descriptionClassName="text-font-accent!"
            description={
              selectedPlan
                ? `مبلغ مجاز: از ${formatNumber(selectedPlan.minAmountToman)} تا ${formatNumber(selectedPlan.maxAmountToman)} تومان`
                : undefined
            }
            validate={multiplyValidator([
              validators.required,
              validators.amountInRange(
                selectedPlan?.minAmountToman ?? 0,
                selectedPlan?.maxAmountToman ?? 0,
              ),
            ])}
            isDisabled={!hasPlan}
          />
          <div className="gap-16x grid grid-cols-1 md:grid-cols-2">
            <RField
              name="installmentCount"
              label="تعداد اقساط"
              Component={ComboboxById}
              items={selectedPlan?.installments?.map((installment) => ({
                id: installment.toString(),
                label: installment.toString(),
              }))}
              placeholder="تعداد اقساط را انتخاب کنید"
              validate={multiplyValidator([validators.required])}
              isDisabled={!hasPlan}
              onChange={() => {
                const step = getValues("installmentIntervalMonths");
                if (step != null && step !== "") {
                  void trigger("installmentIntervalMonths");
                }
              }}
            />
            <RField
              name="installmentIntervalMonths"
              label="فاصله اقساط (ماه)"
              Component={TextInput}
              number
              hasSeparator
              hasSub={!!selectedPlan}
              Left={<p className="body-base text-font-neutral">ماه</p>}
              descriptionClassName="text-font-accent!"
              description={
                selectedPlan
                  ? `فاصله مجاز اقساط: از ${String(selectedPlan.minInterval)} تا ${String(selectedPlan.maxInterval)} ماه`
                  : undefined
              }
              validate={multiplyValidator([
                validators.required,
                validators.installmentIntervalInRange(
                  selectedPlan?.minInterval,
                  selectedPlan?.maxInterval,
                ),
                validators.dividesInstallmentCount,
              ])}
              isDisabled={!hasPlan}
            />
          </div>
        </div>
        <Button
          type="button"
          variant="outlined"
          className="w-full"
          isPending={isQuoting}
          planLocked={!canWriteLoans}
          planFeature="loans"
          isDisabled={canWriteLoans && (!hasPlan || isQuoting)}
          onPress={() => void handleQuote()}
        >
          محاسبه اقساط
        </Button>
        {isQuoting && (
          <div className="gap-16x p-12x rounded-8r bg-surface-subtle flex flex-row items-center">
            <Spinner size={24} className="shrink-0" />
            <p className="body-base">
              در حال محاسبه اقساط هستیم ... <br />
              لطفاً چند لحظه صبر کنید تا مبلغ و برنامه بازپرداخت محاسبه شود.
            </p>
          </div>
        )}
        {!isQuoting && quote && (
          <div className="gap-16x bg-surface-defaultWhite border-border-subtle rounded-12r p-16x flex flex-col">
            <InstallmentCalculationResult
              title="مبلغ درخواستی"
              value={quote.loanAmountToman}
              postfix="تومان"
            />
            <InstallmentCalculationResult
              title="مبلغ واریزی برای تابلوساز"
              value={quote.walletCharge}
              postfix="تومان"
            />
            <InstallmentCalculationResult
              title="تعداد اقساط/چک"
              value={quote.numberOfInstallments}
              postfix="عدد"
            />
            <InstallmentCalculationResult
              title="پیش‌پرداخت"
              value={quote.prepaymentToman}
              postfix="تومان"
            />
            <InstallmentCalculationResult
              title="مبلغ هر قسط"
              value={quote.installmentAmountToman}
              postfix="تومان"
            />
            <InstallmentCalculationResult
              title="مبلغ پرداخت نهایی"
              value={quote.totalPaymentToman}
              postfix="تومان"
            />
          </div>
        )}
      </LoanStepShell>
    </div>
  );
};

export default Plan;

function InstallmentCalculationResult({
  title,
  value,
  postfix,
}: {
  title: string;
  value: number | null | undefined;
  postfix: string;
}) {
  return (
    <div className="flex flex-row items-center justify-between">
      <p className="body-base text-font-neutral">{title}</p>
      <p className="body-base text-font-default gap-4x flex flex-row items-center">
        <span>{value == null ? "-" : formatNumber(value)}</span> {postfix}
      </p>
    </div>
  );
}
