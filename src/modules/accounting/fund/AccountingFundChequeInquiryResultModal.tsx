"use client";

import ModalHeader from "@/components/modals/ModalHeader";
import { IconAltArrowDown, IconAltArrowUp } from "icons";
import { useState } from "react";
import Button from "st/components/Button";
import { ResponsiveModal } from "st/components/Modal";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { formatNumber } from "st/utils/parser";
import type {
  AccountingChequeInquiry,
  AccountingChequeInquiryItem,
} from "./cheques.types";

const formatAmount = (value?: string | null) => {
  if (value == null || value === "") return "—";
  return `${formatNumber(value, "en")} ریال`;
};

const formatText = (value?: string | null) => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : "—";
};

/** Bank inquiry dates arrive as Jalali YYYYMMDD (e.g. 13980511). */
const formatChequeJalaliDate = (value?: string | null) => {
  if (!value) return "—";
  const digits = value.replace(/\D/g, "");
  if (digits.length !== 8) return formatText(value);
  return `${digits.slice(0, 4)}/${digits.slice(4, 6)}/${digits.slice(6, 8)}`;
};

const Field = ({ label, value }: { label: string; value: string }) => (
  <div className="gap-8x flex min-w-0 items-start text-right">
    <span className="body-base text-font-default shrink-0 whitespace-nowrap">
      {label}
    </span>
    <span className="body-base text-font-brand min-w-0 break-words">{value}</span>
  </div>
);

function ChequeInquiryAccordionItem({
  index,
  cheque,
  defaultOpen,
}: {
  index: number;
  cheque: AccountingChequeInquiryItem;
  defaultOpen: boolean;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="bg-surface-default rounded-8r p-16x gap-16x flex w-full flex-col">
      <button
        type="button"
        className="gap-8x flex w-full items-center text-right"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        {isOpen ? (
          <IconAltArrowUp className="size-6 shrink-0" />
        ) : (
          <IconAltArrowDown className="size-6 shrink-0" />
        )}
        <span className="heading-b6 text-font-default min-w-0 flex-1">
          چک {index + 1}
        </span>
      </button>

      {isOpen ? (
        <>
          <div className="border-border-subtle border-t border-dashed" />
          <div className="gap-16x grid w-full grid-cols-1 sm:grid-cols-3">
            <Field label="شماره چک:" value={formatText(cheque.chequeNumber)} />
            <Field label="شناسه صیادی:" value={formatText(cheque.chequeID)} />
            <Field label="مبلغ چک:" value={formatAmount(cheque.amount)} />
            <Field
              label="مبلغ برگشتی:"
              value={formatAmount(cheque.bouncedAmount)}
            />
            <Field
              label="شماره حساب:"
              value={formatText(cheque.accountNumber)}
            />
            <Field label="کد بانک:" value={formatText(cheque.bankCode)} />
            <Field label="کد شعبه:" value={formatText(cheque.branchCode)} />
            <Field
              label="شرح شعب:"
              value={formatText(cheque.branchDescription)}
            />
            <Field
              label="شعبه برگشت زننده:"
              value={formatText(cheque.dishonoringBranchName)}
            />
            <Field
              label="کد شعبه برگشت:"
              value={formatText(cheque.branchCodeBounced)}
            />
            <Field
              label="علت برگشت:"
              value={formatText(cheque.dishonorReason)}
            />
            <Field
              label="تاریخ چک شمسی:"
              value={formatChequeJalaliDate(cheque.chequeDate)}
            />
          </div>
        </>
      ) : null}
    </div>
  );
}

export default function AccountingFundChequeInquiryResultModal({
  ref,
}: {
  ref: ModalRefType;
}) {
  const {
    isOpen,
    close,
    payload: inquiry,
  } = useModalController<AccountingChequeInquiry>({ ref });

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
  };

  const cheques = inquiry?.chequeList ?? [];

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalClassName="max-w-[960px]"
      modalName="accounting-fund-cheque-inquiry-result"
    >
      <div className="gap-24x flex flex-col">
        <ModalHeader
          title="جزئیات استعلام ذخیره شد"
          description="جزئیات استعلام ها را مشاهده کنید"
          onOpenChange={handleOpenChange}
        />

        {cheques.length > 0 ? (
          <div className="gap-16x flex flex-col">
            {cheques.map((cheque, index) => (
              <ChequeInquiryAccordionItem
                key={cheque.chequeID ?? `${cheque.chequeNumber}-${index}`}
                index={index}
                cheque={cheque}
                defaultOpen={index === 0}
              />
            ))}
          </div>
        ) : null}

        <div className="pt-12x border-border-subtle border-t border-dashed">
          <Button color="ghost" className="w-full sm:w-auto" onPress={close}>
            بازگشت
          </Button>
        </div>
      </div>
    </ResponsiveModal>
  );
}
