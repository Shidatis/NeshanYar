"use client";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import { useForm } from "react-hook-form";
import CustomDatePicker from "st/components/Form/DatePicker/CustomDatePicker";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import { ResponsiveModal } from "st/components/Modal";
import { validators } from "st/constants/validators";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { formatNumber } from "st/utils/parser";
import type { AccountingCheque } from "./cheques.types";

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

export default function AccountingFundChequeCancelModal({
  ref,
}: {
  ref: ModalRefType;
}) {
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

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalClassName="max-w-[600px]"
      modalName="accounting-fund-cheque-cancel"
    >
      <RForm
        methods={methods}
        onSubmit={() => undefined}
        className="gap-24x flex flex-col"
      >
        <ModalHeader
          title="ابطال چک"
          description="از این بخش می‌توانید عملیات ابطال چک را ثبت کنید"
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
            validate={validators.required}
            hasClear
            portal
          />
          <RField
            name="reason"
            label="شرح / علت"
            placeholder="شرح / علت انتقال را وارد کنید"
            Component={TextAreaInput}
          />
        </div>

        <ModalFooter
          onOpenChange={handleOpenChange}
          cancelButtonText="لغو و بازگشت"
          submitButtonText="ثبت عملیات"
        />
      </RForm>
    </ResponsiveModal>
  );
}
