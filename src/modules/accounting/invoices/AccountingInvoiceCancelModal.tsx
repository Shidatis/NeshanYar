"use client";

import ModalHeader from "@/components/modals/ModalHeader";
import { useForm } from "react-hook-form";
import Button from "st/components/Button";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import { ResponsiveModal } from "st/components/Modal";
import { GetApi, SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useApiMutation } from "st/hooks/useApi";
import type { AccountingInvoice } from "./invoices.types";
import { useAccountingWrite } from "@/modules/dashboard/subscription/useAccountingWrite";
import { useNotifyPlanLock } from "@/modules/dashboard/subscription/planLockNotice";

type FormValues = {
  reason: string;
};

const EMPTY_VALUES: FormValues = {
  reason: "",
};

export default function AccountingInvoiceCancelModal({
  ref,
}: {
  ref: ModalRefType;
}) {
  const canWrite = useAccountingWrite();
  const notifyPlanLock = useNotifyPlanLock();
  const methods = useForm<FormValues>({ defaultValues: EMPTY_VALUES });

  const {
    isOpen,
    close,
    payload: invoice,
  } = useModalController<AccountingInvoice>({
    ref,
    onOpen: () => methods.reset(EMPTY_VALUES),
    onClose: () => methods.reset(EMPTY_VALUES),
  });

  const invoiceId = invoice?.id ?? "";
  const invoiceNumber = invoice?.number?.trim() || "";

  const { mutate, isPending } = useApiMutation({
    url: SendApi.cancelAccountingInvoice(""),
    method: "POST",
    successMessage: "فاکتور با موفقیت باطل شد",
    invalidateQueries: [
      GetApi.accountingInvoices.key,
      GetApi.accountingInvoicesSummary.key,
      ...(invoiceId ? [GetApi.accountingInvoice.key(invoiceId)] : []),
      GetApi.accountingInventory.key,
    ],
    onSuccess: () => close(),
  });

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
  };

  const handleSubmit = (values: FormValues) => {
    if (!canWrite) {
      notifyPlanLock?.("accounting");
      return;
    }
    if (!invoiceId || isPending) return;
    const reason = values.reason.trim();
    if (!reason) return;
    mutate({ reason }, SendApi.cancelAccountingInvoice(invoiceId));
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalClassName="max-w-[600px]"
      modalName="ابطال فاکتور"
    >
      <RForm
        methods={methods}
        onSubmit={handleSubmit}
        className="gap-24x flex flex-col"
      >
        <ModalHeader
          title={`ابطال فاکتور${invoiceNumber ? ` #${invoiceNumber}` : ""}`}
          description="آیا از باطل کردن این فاکتور اطمینان دارید؟"
          onOpenChange={handleOpenChange}
        />

        <div className="gap-8x flex flex-col items-center text-center">
          <p className="heading-6 text-font-default">
            این عملیات دائمی است و قابل بازگشت نیست.
          </p>
          <p className="body-base text-font-default">
            از انجام آن اطمینان حاصل کنید.
          </p>
        </div>

        <RField
          name="reason"
          label="علت ابطال"
          Component={TextAreaInput}
          placeholder="دلیل ابطال این فاکتور را توضیح دهید"
          size="sm"
          hasStar
          validate={validators.required}
        />

        <div className="pt-12x gap-16x border-border-subtle flex flex-col-reverse border-t border-dashed sm:flex-row">
          <Button
            color="ghost"
            onPress={() => handleOpenChange(false)}
            className="w-full"
          >
            لغو و بازگشت
          </Button>
          <Button
            color="error"
            type="submit"
            className="w-full"
            isPending={isPending}
            planLocked={!canWrite} planFeature="accounting"
          >
            تایید ابطال
          </Button>
        </div>
      </RForm>
    </ResponsiveModal>
  );
}
