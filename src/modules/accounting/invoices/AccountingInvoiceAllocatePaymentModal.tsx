"use client";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import { useForm } from "react-hook-form";
import Combobox, { type ComboOption } from "st/components/Form/Combobox/Combobox";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextInput from "st/components/Form/TextInput";
import { ResponsiveModal } from "st/components/Modal";
import { GetApi, SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import { formatNumber } from "st/utils/parser";
import {
  readDecimal,
  unwrapAvailablePayments,
  type AvailablePayment,
} from "./invoices.types";

type PaymentOption = ComboOption & {
  availableAmount?: number;
  allocatedToInvoice?: number;
};

type FormValues = {
  payment: PaymentOption | null;
  amount: string;
};

type Payload = {
  invoiceId: string;
};

const EMPTY_VALUES: FormValues = {
  payment: null,
  amount: "",
};

const paymentLabel = (payment: AvailablePayment) => {
  const account = payment.accountName?.trim() || "—";
  const description = payment.description?.trim();
  const title = description ? `${account} / ${description}` : account;
  const remaining = formatNumber(readDecimal(payment.availableAmount), "en");
  return `${title} - مانده: ${remaining} ریال`;
};

const validateAmount = (value: unknown, values: FormValues) => {
  if (value == null || value === "") return "این فیلد نمیتواند خالی باشد";
  const amount = readDecimal(value);
  if (amount <= 0) return "مبلغ باید بیشتر از صفر باشد";
  const available = readDecimal(values.payment?.availableAmount);
  if (amount > available) return "مبلغ از مانده قابل تخصیص بیشتر است";
};

export default function AccountingInvoiceAllocatePaymentModal({
  ref,
}: {
  ref: ModalRefType;
}) {
  const methods = useForm<FormValues>({ defaultValues: EMPTY_VALUES });
  const { isOpen, close, payload } = useModalController<Payload>({
    ref,
    onOpen: () => methods.reset(EMPTY_VALUES),
    onClose: () => methods.reset(EMPTY_VALUES),
  });
  const invoiceId = payload?.invoiceId ?? "";

  const paymentsQuery = useApiQuery({
    url: GetApi.accountingInvoiceAvailablePayments.url(invoiceId),
    queryKey: GetApi.accountingInvoiceAvailablePayments.key(invoiceId),
    queryOptions: { enabled: isOpen && !!invoiceId },
  });
  const payments = unwrapAvailablePayments(paymentsQuery.data);
  const options: PaymentOption[] = payments.map((payment) => ({
    id: payment.paymentId,
    label: paymentLabel(payment),
    availableAmount: readDecimal(payment.availableAmount),
    allocatedToInvoice: readDecimal(payment.allocatedToInvoice),
  }));

  const { mutate, isPending } = useApiMutation({
    url: SendApi.allocateAccountingInvoicePayment(""),
    method: "POST",
    successMessage: "تخصیص دریافت با موفقیت ثبت شد",
    invalidateQueries: [
      GetApi.accountingInvoices.key,
      ...(invoiceId
        ? [
            GetApi.accountingInvoice.key(invoiceId),
            GetApi.accountingInvoiceSettlement.key(invoiceId),
            GetApi.accountingInvoiceAvailablePayments.key(invoiceId),
          ]
        : []),
      GetApi.accountingPayments.key,
    ],
    onSuccess: () => close(),
  });

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
  };

  const handleSubmit = (values: FormValues) => {
    if (!invoiceId || isPending || !values.payment?.id) return;
    const amount = readDecimal(values.amount);
    const available = readDecimal(values.payment.availableAmount);
    if (amount <= 0 || amount > available) return;
    mutate(
      {
        paymentId: String(values.payment.id),
        amount,
        expectedAllocatedAmount: readDecimal(values.payment.allocatedToInvoice),
      },
      SendApi.allocateAccountingInvoicePayment(invoiceId),
    );
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalClassName="max-w-[600px]"
      modalName="تخصیص دریافت به فاکتور"
    >
      <RForm
        methods={methods}
        onSubmit={handleSubmit}
        className="gap-24x flex flex-col"
      >
        <ModalHeader
          title="دریافت‌های قبلی قابل تخصیص"
          description="فقط مبلغ مربوط به همین سفارش را انتخاب کنید. اعمال آن موجودی حساب را تغییر نمی‌دهد."
          onOpenChange={handleOpenChange}
        />

        {paymentsQuery.isError ? (
          <p className="body-base text-font-default text-right" role="alert">
            دریافت فهرست ممکن نبود.
          </p>
        ) : !paymentsQuery.isLoading && options.length === 0 ? (
          <p className="body-base text-font-default text-right">
            مبلغ تخصیص‌نیافته‌ای وجود ندارد.
          </p>
        ) : null}

        <div className="gap-16x flex flex-col">
          <RField
            name="payment"
            label="انتخاب دریافت / پرداخت قبلی"
            Component={Combobox}
            items={options}
            placeholder="انتخاب کنید"
            canSearch
            portal
            isLoading={paymentsQuery.isLoading}
            hasStar
            validate={validators.required}
          />
          <RField
            name="amount"
            label="مبلغ اعمال ( ریال )"
            Component={TextInput}
            placeholder="مبلغ را به ریال وارد کنید"
            number
            hasSeparator
            hasStar
            validate={validateAmount}
          />
        </div>

        <ModalFooter
          onOpenChange={handleOpenChange}
          cancelButtonText="لغو و بازگشت"
          submitButtonText="ثبت دریافت / پرداخت"
          isPending={isPending}
        />
      </RForm>
    </ResponsiveModal>
  );
}
