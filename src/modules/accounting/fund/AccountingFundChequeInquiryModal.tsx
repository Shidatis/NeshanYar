"use client";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import { useForm } from "react-hook-form";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextInput from "st/components/Form/TextInput";
import { ResponsiveModal } from "st/components/Modal";
import { SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useApiMutation } from "st/hooks/useApi";
import { multiplyValidator } from "st/utils/utils";

type FormValues = {
  nationalCode: string;
};

const EMPTY_VALUES: FormValues = {
  nationalCode: "",
};

export default function AccountingFundChequeInquiryModal({
  ref,
}: {
  ref: ModalRefType;
}) {
  const methods = useForm<FormValues>({ defaultValues: EMPTY_VALUES });

  const { isOpen, close } = useModalController({
    ref,
    onOpen: () => methods.reset(EMPTY_VALUES),
    onClose: () => methods.reset(EMPTY_VALUES),
  });

  const { mutate, isPending } = useApiMutation({
    url: SendApi.inquireAccountingCheque,
    method: "POST",
    successMessage: "استعلام با موفقیت انجام شد",
    onSuccess: () => {
      // Result UI after response model is confirmed
    },
  });

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
  };

  const handleSubmit = (values: FormValues) => {
    const nationalCode = values.nationalCode.trim();
    if (!nationalCode) return;

    mutate({ nationalCode });
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalClassName="max-w-[500px]"
      modalName="accounting-fund-cheque-inquiry"
    >
      <RForm
        methods={methods}
        onSubmit={handleSubmit}
        className="gap-24x flex flex-col"
      >
        <ModalHeader
          title="استعلام چک برگشتی"
          description="از این بخش می‌توانید سوابق برگشت چک شخص را استعلام بگیرید."
          onOpenChange={handleOpenChange}
        />

        <div className="gap-16x flex flex-col">
          <RField
            name="nationalCode"
            label="کدملی شخص"
            placeholder="کدملی ۱۰ رقمی شخص را وارد کنید"
            Component={TextInput}
            number
            hasSeparator={false}
            maxLength={10}
            validate={multiplyValidator([
              validators.required,
              validators.nationalCode,
            ])}
          />
          <p className="body-base text-font-accent">
            نتیجه از سرویس بانکی دریافت می‌شود و وضعیت چک‌های حسابداری را تغییر
            نمی‌دهد.
          </p>
        </div>

        <ModalFooter
          onOpenChange={handleOpenChange}
          cancelButtonText="بازگشت"
          submitButtonText="استعلام"
          isPending={isPending}
        />
      </RForm>
    </ResponsiveModal>
  );
}
