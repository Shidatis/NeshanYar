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
import { useModalController, type ModalRefType } from "st/hooks/ModalRef";
import { useApiMutation } from "st/hooks/useApi";
import { formatNumber } from "st/utils/parser";
import { multiplyValidator } from "st/utils/utils";
import { savePaymentReceiptDraft } from "./paymentReceiptStorage";
import type { WalletTopupBody, WalletTopupResponse } from "./wallet.types";

type ChargeWalletValues = {
  amountToman: string;
};

const DEFAULT_VALUES: ChargeWalletValues = {
  amountToman: "",
};

const MIN_TOPUP_TOMAN = 2000;

const minTopupAmount = (value: unknown) => {
  if (value == null || value === "") return;
  const amount = Number(value);
  if (Number.isNaN(amount)) return "مبلغ نامعتبر است";
  if (amount < MIN_TOPUP_TOMAN) {
    return `حداقل مبلغ شارژ ${formatNumber(MIN_TOPUP_TOMAN, "en")} تومان است`;
  }
};

const ChargeWalletModal = ({ ref }: { ref: ModalRefType }) => {
  const methods = useForm<ChargeWalletValues>({ defaultValues: DEFAULT_VALUES });

  const { isOpen, setIsOpen } = useModalController({
    ref,
    onOpen: () => methods.reset(DEFAULT_VALUES),
  });

  const { mutate: topup, isPending } = useApiMutation<
    WalletTopupResponse,
    WalletTopupBody
  >({
    url: SendApi.walletTopup,
    hasSuccessToast: false,
    onSuccess: (res) => {
      savePaymentReceiptDraft({
        kind: "topup",
        amountToman: res.data.amountToman,
        authority: res.data.authority,
      });
      window.location.assign(res.data.paymentUrl);
    },
  });

  const handleSubmit = (values: ChargeWalletValues) => {
    topup({ amountToman: Number(values.amountToman) });
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      modalName="charge-wallet"
      desktopModalClassName="w-full max-w-[600px]"
    >
      <RForm
        methods={methods}
        onSubmit={handleSubmit}
        className="gap-24x flex flex-col"
      >
        <ModalHeader
          title="افزایش موجودی"
          description="موجودی کیف‌پول خود را برای تراکنش‌های مالی افزایش دهید."
          onOpenChange={setIsOpen}
        />

        <RField
          name="amountToman"
          label="مبلغ مورد نظر"
          Component={TextInput}
          number
          hasSeparator
          placeholder="مبلغ را به تومان وارد کنید."
          validate={multiplyValidator([validators.required, minTopupAmount])}
          Left={
            <span className="body-base text-font-neutral shrink-0">تومان</span>
          }
        />

        <ModalFooter
          onOpenChange={setIsOpen}
          submitButtonText="تایید و پرداخت"
          cancelButtonText="لغو و بازگشت"
          isPending={isPending}
        />
      </RForm>
    </ResponsiveModal>
  );
};

export default ChargeWalletModal;
