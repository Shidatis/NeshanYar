"use client";

import { useAccountingWrite } from "@/modules/dashboard/subscription/useAccountingWrite";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import { RFieldRialTomanHint } from "@/modules/accounting/RialTomanHint";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import Combobox, {
  type ComboOption,
} from "st/components/Form/Combobox/Combobox";
import ComboboxData from "st/components/Form/ComboboxData";
import CustomDatePicker from "st/components/Form/DatePicker/CustomDatePicker";
import { toYmd } from "st/components/Form/DatePicker/datePickerTime";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import TextInput from "st/components/Form/TextInput";
import { ResponsiveModal } from "st/components/Modal";
import { GetApi, SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import { formatNumber, p2e } from "st/utils/parser";
import type { AccountingCheque, BounceChequeBody } from "./cheques.types";

type FormValues = {
  date: string;
  bounceFee: string;
  bounceFeeBankAccount: ComboOption | null;
  reason: string;
};

const EMPTY_VALUES: FormValues = {
  date: "",
  bounceFee: "",
  bounceFeeBankAccount: null,
  reason: "",
};

const formatAmount = (value?: number | null) =>
  value == null ? "—" : `${formatNumber(value, "en")} ریال`;

const toNumber = (value: unknown) => {
  const n = Number(p2e(String(value ?? "")).replace(/,/g, "").trim());
  return Number.isFinite(n) ? n : null;
};

const readDefaultBounceFee = (response: unknown): string => {
  const root =
    response && typeof response === "object"
      ? (response as Record<string, unknown>)
      : null;
  const nested =
    root?.data && typeof root.data === "object"
      ? (root.data as Record<string, unknown>)
      : null;
  const fee = toNumber((nested ?? root)?.defaultIssuedBounceFee);
  return fee == null ? "" : String(fee);
};

export default function AccountingFundChequeBounceModal({
  ref,
}: {
  ref: ModalRefType;
}) {
  const canWrite = useAccountingWrite();
  const methods = useForm<FormValues>({ defaultValues: EMPTY_VALUES });

  const {
    isOpen,
    close,
    payload: cheque,
  } = useModalController<AccountingCheque>({
    ref,
    onOpen: () => methods.reset(EMPTY_VALUES),
    onClose: () => methods.reset(EMPTY_VALUES),
  });

  const chequeId = cheque?.id ?? "";
  const isIssued = cheque?.type === "issued";

  const { data: settings } = useApiQuery({
    url: GetApi.accountingChequeSettings.url,
    queryKey: GetApi.accountingChequeSettings.key,
    queryOptions: { enabled: isOpen && isIssued },
  });

  useEffect(() => {
    if (!isOpen || !isIssued || !settings) return;
    if (methods.getFieldState("bounceFee").isDirty) return;
    methods.setValue("bounceFee", readDefaultBounceFee(settings));
  }, [isOpen, isIssued, settings, methods]);

  const bounceFee = useWatch({ control: methods.control, name: "bounceFee" });
  const hasFee = (toNumber(bounceFee) ?? 0) > 0;

  const { mutate, isPending } = useApiMutation({
    url: SendApi.bounceAccountingCheque(""),
    method: "POST",
    successMessage: "برگشت چک با موفقیت ثبت شد",
    invalidateQueries: [
      GetApi.accountingCheques.key,
      GetApi.accountingFundAccounts.key,
      GetApi.accountingFundSummary.key,
    ],
    onSuccess: () => {
      close();
    },
  });

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
  };

  const handleSubmit = (values: FormValues) => {
    if (!chequeId || !values.date) return;

    const body: BounceChequeBody = { date: values.date };

    const reason = values.reason.trim();
    if (reason) body.reason = reason;

    if (isIssued) {
      body.bounceFee = toNumber(values.bounceFee) ?? 0;
      if (values.bounceFeeBankAccount?.id) {
        body.bounceFeeBankAccountId = String(values.bounceFeeBankAccount.id);
      }
    }

    mutate(body, SendApi.bounceAccountingCheque(chequeId));
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalClassName="max-w-[600px]"
      modalName="accounting-fund-cheque-bounce"
    >
      <RForm
        methods={methods}
        onSubmit={handleSubmit}
        className="gap-24x flex flex-col"
      >
        <ModalHeader
          title="ثبت برگشت چک"
          description="از این بخش می‌توانید عملیات برگشت چک را ثبت کنید"
          onOpenChange={handleOpenChange}
        />

        <div className="bg-surface-default rounded-8r gap-24x p-16x flex flex-wrap items-center">
          <div className="gap-4x flex items-baseline">
            <span className="body-base text-font-neutral">شماره چک:</span>
            <span className="body-base text-font-brand">
              {cheque?.number?.trim() || "—"}
            </span>
          </div>
          <div className="gap-4x flex items-baseline">
            <span className="body-base text-font-neutral">مبلغ:</span>
            <span className="body-base text-font-brand">
              {formatAmount(cheque?.amount)}
            </span>
          </div>
        </div>

        <div className="gap-16x flex flex-col">
          <RField
            name="date"
            label="تاریخ واقعی عملیات"
            placeholder="تاریخ را انتخاب کنید"
            Component={CustomDatePicker}
            maxDate={toYmd(new Date())}
            validate={validators.required}
            hasClear
            portal
          />
          {isIssued && (
            <>
              <div className="gap-8x flex flex-col">
                <RField
                  name="bounceFee"
                  label="مبلغ"
                  placeholder="مبلغ را وارد کنید"
                  Component={TextInput}
                  number
                  Left={
                    <span className="text-font-neutral body-base ps-4x">
                      ریال
                    </span>
                  }
                />
                <RFieldRialTomanHint name="bounceFee" />
                <p className="body-base text-font-error">
                  مبلغ پیش‌فرض قابل تغییر است. صفر یعنی بدون کارمزد.
                </p>
              </div>
              <ComboboxData
                url={GetApi.accountingFundAccounts.url}
                queryKey={[
                  ...GetApi.accountingFundAccounts.key,
                  "cheque-bounce",
                ]}
                datakey="data.items"
                id="id"
                label="name"
                hasPagination
              >
                <RField
                  name="bounceFeeBankAccount"
                  label="حساب بانکی کسر کارمزد"
                  Component={Combobox}
                  placeholder="حساب صندوق یا بانک را انتخاب کنید"
                  canSearch
                  portal
                  validate={hasFee ? validators.required : undefined}
                />
              </ComboboxData>
            </>
          )}
          <RField
            name="reason"
            label="شرح / علت"
            placeholder="شرح / علت برگشت را وارد کنید"
            Component={TextAreaInput}
          />
        </div>

        <ModalFooter
          onOpenChange={handleOpenChange}
          cancelButtonText="لغو و بازگشت"
          submitButtonText="ثبت عملیات"
          isPending={isPending}
          planLocked={!canWrite} planFeature="accounting"
          />
      </RForm>
    </ResponsiveModal>
  );
}
