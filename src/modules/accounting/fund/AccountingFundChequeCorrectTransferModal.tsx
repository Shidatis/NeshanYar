"use client";

import { useAccountingWrite } from "@/modules/dashboard/subscription/useAccountingWrite";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import { useForm } from "react-hook-form";
import CustomDatePicker from "st/components/Form/DatePicker/CustomDatePicker";
import { toYmd } from "st/components/Form/DatePicker/datePickerTime";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import { ResponsiveModal } from "st/components/Modal";
import { GetApi, SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useApiMutation } from "st/hooks/useApi";
import { formatNumber } from "st/utils/parser";
import type {
  AccountingCheque,
  ReverseEndorsementChequeBody,
} from "./cheques.types";

type FormValues = {
  date: string;
  reason: string;
};

const EMPTY_VALUES: FormValues = {
  date: "",
  reason: "",
};

const formatAmount = (value?: number | null) =>
  value == null ? "—" : `${formatNumber(value, "en")} ریال`;

export default function AccountingFundChequeCorrectTransferModal({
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

  const { mutate, isPending } = useApiMutation({
    url: SendApi.reverseEndorsementAccountingCheque(""),
    method: "POST",
    successMessage: "اصلاح واگذاری چک با موفقیت ثبت شد",
    invalidateQueries: [
      GetApi.accountingCheques.key,
      GetApi.accountingChequeEndorsements.key(chequeId),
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

    const body: ReverseEndorsementChequeBody = { date: values.date };

    const reason = values.reason.trim();
    if (reason) body.reason = reason;

    mutate(body, SendApi.reverseEndorsementAccountingCheque(chequeId));
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalClassName="max-w-[600px]"
      modalName="accounting-fund-cheque-correct-transfer"
    >
      <RForm
        methods={methods}
        onSubmit={handleSubmit}
        className="gap-24x flex flex-col"
      >
        <ModalHeader
          title="اصلاح واگذاری چک"
          description="از این بخش می‌توانید واگذاری چک را اصلاح کنید"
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
            label="تاریخ عملیات"
            placeholder="تاریخ را انتخاب کنید"
            Component={CustomDatePicker}
            maxDate={toYmd(new Date())}
            validate={validators.required}
            hasClear
            portal
          />
          <RField
            name="reason"
            label="شرح / علت"
            placeholder="شرح / علت اصلاح واگذاری را وارد کنید"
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
