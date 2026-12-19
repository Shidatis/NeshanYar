"use client";

import { useAccountingWrite } from "@/modules/dashboard/subscription/useAccountingWrite";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import { IconClose } from "icons";
import { useForm } from "react-hook-form";
import Badge from "st/components/Badge";
import Combobox, { type ComboOption } from "st/components/Form/Combobox/Combobox";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import { ResponsiveModal } from "st/components/Modal";
import { GetApi, SendApi } from "st/constants/api";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import { formatNumber } from "st/utils/parser";
import {
  readDecimal,
  unwrapAvailableCheques,
  type AvailableCheque,
} from "./invoices.types";

type ChequeOption = ComboOption & {
  badgeLabel?: string;
};

type FormValues = {
  pick: ChequeOption | null;
  selected: ChequeOption[];
};

type Payload = {
  invoiceId: string;
};

const EMPTY_VALUES: FormValues = {
  pick: null,
  selected: [],
};

const chequeLabel = (cheque: AvailableCheque) => {
  const bank = cheque.bankName?.trim() || "—";
  const number = cheque.number?.trim() || "—";
  const remaining = formatNumber(readDecimal(cheque.availableAmount), "en");
  return `چک / ${bank} / ${number} قابل تخصیص: ${remaining} ریال`;
};

const chequeBadgeLabel = (cheque: AvailableCheque) => {
  const bank = cheque.bankName?.trim() || "—";
  const number = cheque.number?.trim() || "—";
  return `چک / ${bank} / ${number}`;
};

export default function AccountingInvoiceChequeAllocation({
  ref,
}: {
  ref: ModalRefType;
}) {
  const canWrite = useAccountingWrite();
  const methods = useForm<FormValues>({ defaultValues: EMPTY_VALUES });
  const { isOpen, close, payload } = useModalController<Payload>({
    ref,
    onOpen: () => methods.reset(EMPTY_VALUES),
    onClose: () => methods.reset(EMPTY_VALUES),
  });
  const invoiceId = payload?.invoiceId ?? "";
  // eslint-disable-next-line react-hooks/incompatible-library
  const selected = methods.watch("selected");

  const chequesQuery = useApiQuery({
    url: GetApi.accountingChequesAvailableForInvoice.url(invoiceId),
    queryKey: GetApi.accountingChequesAvailableForInvoice.key(invoiceId),
    queryOptions: { enabled: isOpen && !!invoiceId },
  });
  const selectedIds = new Set(selected.map((item) => String(item.id)));
  const options: ChequeOption[] = unwrapAvailableCheques(chequesQuery.data)
    .filter((cheque) => !selectedIds.has(cheque.id))
    .map((cheque) => ({
      id: cheque.id,
      label: chequeLabel(cheque),
      badgeLabel: chequeBadgeLabel(cheque),
    }));

  const { mutate, isPending } = useApiMutation({
    url: SendApi.allocateAccountingCheque(""),
    method: "POST",
    successMessage: "تخصیص چک با موفقیت ثبت شد",
    invalidateQueries: [
      GetApi.accountingInvoices.key,
      ...(invoiceId
        ? [
            GetApi.accountingInvoice.key(invoiceId),
            GetApi.accountingInvoiceSettlement.key(invoiceId),
            GetApi.accountingChequesAvailableForInvoice.key(invoiceId),
          ]
        : []),
      GetApi.accountingCheques.key,
    ],
    onSuccess: () => close(),
  });

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
  };

  const handlePick = (value: ChequeOption | null) => {
    if (!value?.id) return;
    const current = methods.getValues("selected");
    if (current.some((item) => String(item.id) === String(value.id))) {
      methods.setValue("pick", null);
      return;
    }
    methods.setValue("selected", [...current, value], {
      shouldValidate: true,
    });
    methods.setValue("pick", null);
  };

  const handleRemove = (id: string | number) => {
    const next = methods
      .getValues("selected")
      .filter((item) => String(item.id) !== String(id));
    methods.setValue("selected", next, { shouldValidate: true });
  };

  const handleSubmit = (values: FormValues) => {
    if (!invoiceId || isPending || values.selected.length === 0) return;
    mutate(
      { chequeIds: values.selected.map((item) => String(item.id)) },
      SendApi.allocateAccountingCheque(invoiceId),
    );
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalClassName="max-w-[600px]"
      modalName="تخصیص چک به فاکتور"
    >
      <RForm
        methods={methods}
        onSubmit={handleSubmit}
        className="gap-24x flex flex-col"
      >
        <ModalHeader
          title="تخصیص چک به فاکتور"
          description="چک‌های در انتظارِ همین شخص که هنوز به هیچ فاکتوری تخصیص داده نشده‌اند را انتخاب کنید. پس از تخصیص، چک از این فهرست حذف می‌شود و مانده فاکتور به‌روزرسانی خواهد شد؛ موجودی بانک یا صندوق تغییری نمی‌کند."
          onOpenChange={handleOpenChange}
        />

        {chequesQuery.isError ? (
          <p className="body-base text-font-default text-right" role="alert">
            دریافت چک‌های قابل تخصیص ممکن نبود.
          </p>
        ) : !chequesQuery.isLoading &&
          options.length === 0 &&
          selected.length === 0 ? (
          <p className="body-base text-font-default text-right">
            چک قابل تخصیصی برای این شخص وجود ندارد.
          </p>
        ) : null}

        <div className="gap-16x flex flex-col">
          <RField
            name="pick"
            label="انتخاب چک"
            Component={Combobox}
            items={options}
            placeholder="انتخاب کنید"
            canSearch
            portal
            isLoading={chequesQuery.isLoading}
            hasStar
            onChange={handlePick}
            validate={(_value, values) =>
              (values as FormValues).selected.length > 0
                ? undefined
                : "حداقل یک چک انتخاب کنید"
            }
          />
          {selected.length > 0 ? (
            <div className="gap-8x flex flex-wrap justify-end">
              {selected.map((item) => (
                <Badge
                  key={String(item.id)}
                  variant="outlined"
                  color="neutral"
                  size="sm"
                  className="gap-4x flex max-w-full cursor-pointer items-center"
                  onClick={() => handleRemove(item.id)}
                >
                  <span className="truncate">
                    {item.badgeLabel ?? item.label}
                  </span>
                  <IconClose width={14} height={14} />
                </Badge>
              ))}
            </div>
          ) : null}
          <p className="body-base text-font-neutral text-right">
            چک‌های تخصیص‌یافته دیگر در فهرست انتخاب نمایش داده نمی‌شوند.
          </p>
        </div>

        <ModalFooter
          onOpenChange={handleOpenChange}
          cancelButtonText="لغو و بازگشت"
          submitButtonText="ثبت تخصیص"
          isPending={isPending}
          planLocked={!canWrite} planFeature="accounting"
          />
      </RForm>
    </ResponsiveModal>
  );
}
