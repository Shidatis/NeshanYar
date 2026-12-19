"use client";

import { useAccountingWrite } from "@/modules/dashboard/subscription/useAccountingWrite";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import CustomDatePicker from "st/components/Form/DatePicker/CustomDatePicker";
import { toYmd } from "st/components/Form/DatePicker/datePickerTime";
import { useForm } from "react-hook-form";
import Combobox, { type ComboOption } from "st/components/Form/Combobox/Combobox";
import ComboboxData from "st/components/Form/ComboboxData";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import { ResponsiveModal } from "st/components/Modal";
import { GetApi, SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useApiMutation } from "st/hooks/useApi";
import { formatNumber } from "st/utils/parser";
import type { AccountingCheque, SettleChequeBody } from "./cheques.types";

type FormValues = {
  treasuryAccount: ComboOption | null;
  date: string;
};

const EMPTY_VALUES: FormValues = {
  treasuryAccount: null,
  date: "",
};

const formatAmount = (value?: number | null) =>
  value == null ? "—" : `${formatNumber(value, "en")} ریال`;

export default function AccountingFundChequeSettleModal({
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
    url: SendApi.settleAccountingCheque(""),
    method: "POST",
    successMessage: "وصول چک با موفقیت ثبت شد",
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
    if (!chequeId || !values.treasuryAccount?.id || !values.date) return;

    const body: SettleChequeBody = {
      date: values.date,
      treasuryAccountId: String(values.treasuryAccount.id),
    };

    mutate(body, SendApi.settleAccountingCheque(chequeId));
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalClassName="max-w-[600px]"
      modalName="accounting-fund-cheque-settle"
    >
      <RForm
        methods={methods}
        onSubmit={handleSubmit}
        className="gap-24x flex flex-col"
      >
        <ModalHeader
          title="وصول چک دریافتی"
          description="از این بخش می‌توانید نسبت به وصول چک اقدام کنید"
          onOpenChange={handleOpenChange}
        />

        <div className="bg-surface-default rounded-8r gap-16x p-16x flex flex-wrap items-start">
          <div className="gap-4x flex min-w-28 flex-col">
            <span className="body-base text-font-neutral">شماره چک</span>
            <span className="body-base text-font-brand">
              {cheque?.number?.trim() || "—"}
            </span>
          </div>
          <div className="gap-4x flex min-w-28 flex-col">
            <span className="body-base text-font-neutral">مبلغ</span>
            <span className="body-base text-font-brand">
              {formatAmount(cheque?.amount)}
            </span>
          </div>
          <div className="gap-4x flex min-w-28 flex-col">
            <span className="body-base text-font-neutral">شخص</span>
            <span className="body-base text-font-brand">
              {cheque?.partyName?.trim() || "—"}
            </span>
          </div>
        </div>

        <div className="gap-16x flex flex-col">
          <ComboboxData
            url={GetApi.accountingFundAccounts.url}
            queryKey={[...GetApi.accountingFundAccounts.key, "cheque-settle"]}
            datakey="data.items"
            id="id"
            label="name"
            hasPagination
          >
            <RField
              name="treasuryAccount"
              label="حساب مقصد / پرداخت"
              Component={Combobox}
              placeholder="حساب صندوق یا بانک را انتخاب کنید"
              canSearch
              portal
              validate={validators.required}
            />
          </ComboboxData>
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
          <p className="body-base text-font-accent">
            با تأیید، کل مبلغ چک به موجودی حساب انتخاب‌شده اضافه می‌شود.
          </p>
        </div>

        <ModalFooter
          onOpenChange={handleOpenChange}
          cancelButtonText="لغو و بازگشت"
          submitButtonText="تایید عملیات"
          isPending={isPending}
          planLocked={!canWrite} planFeature="accounting"
          />
      </RForm>
    </ResponsiveModal>
  );
}
