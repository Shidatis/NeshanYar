"use client";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import dynamic from "next/dynamic";
import { useForm, useWatch } from "react-hook-form";
import RadioGroup from "st/components/Form/RadioGroup/RadioGroup";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextInput from "st/components/Form/TextInput";
import { ResponsiveModal } from "st/components/Modal";
import { ymdToJalali } from "st/components/Form/RulerDatePicker/jalali";
import { SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useApiMutation } from "st/hooks/useApi";
import type { AccountingParty } from "./parties.types";

const CustomDatePicker = dynamic(
  () => import("st/components/Form/DatePicker/CustomDatePicker"),
  { ssr: false },
);

type OpeningSide = "debtor" | "creditor";

type FormValues = {
  side: OpeningSide;
  amount: string;
  date: string;
};

const EMPTY_VALUES: FormValues = {
  side: "debtor",
  amount: "",
  date: "",
};

type PartyPayload = Pick<AccountingParty, "id" | "name">;

const toNumber = (value: string) => {
  const n = Number(String(value).replace(/,/g, "").trim());
  return Number.isFinite(n) ? n : null;
};

const toJalaliYmd = (ymd: string) => {
  const { year, month, day } = ymdToJalali(ymd);
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
};

const AMOUNT_PLACEHOLDER: Record<OpeningSide, string> = {
  debtor: "مبلغ بدهی شخص را وارد کنید",
  creditor: "مبلغ طلب شخص را وارد کنید",
};

export default function AccountingPartyInitialBalanceModal({
  ref,
}: {
  ref: ModalRefType;
}) {
  const methods = useForm<FormValues>({ defaultValues: EMPTY_VALUES });
  const side = useWatch({
    control: methods.control,
    name: "side",
  });

  const { isOpen, close, payload: party } = useModalController<PartyPayload>({
    ref,
    onOpen: () => methods.reset(EMPTY_VALUES),
    onClose: () => methods.reset(EMPTY_VALUES),
  });

  const { mutate, isPending } = useApiMutation({
    url: SendApi.createAccountingPartyOpeningBalance(party?.id ?? ""),
    method: "POST",
    successMessage: "بدهکاری - بستانکاری اولیه با موفقیت ثبت شد",
    onSuccess: () => {
      close();
    },
  });

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
  };

  const handleSubmit = (values: FormValues) => {
    if (!party) return;

    const amount = toNumber(values.amount);
    if (amount == null || !values.date) return;

    mutate(
      {
        date: toJalaliYmd(values.date),
        amount,
        side: values.side,
      },
      SendApi.createAccountingPartyOpeningBalance(party.id),
    );
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalClassName="max-w-[600px]"
      modalName="accounting-party-opening-balance"
    >
      <RForm
        methods={methods}
        onSubmit={handleSubmit}
        className="gap-24x flex flex-col"
      >
        <ModalHeader
          title="ثبت بدهکاری - بستانکاری اولیه"
          description="بدهکاری - بستانکاری اولیه شخص را وارد کنید"
          onOpenChange={handleOpenChange}
        />

        <div className="bg-surface-brandSubtle rounded-8r gap-4x p-12x flex flex-col">
          <span className="body-base text-font-neutral">نام شخص</span>
          <span className="body-base text-font-brand">
            {party?.name || "—"}
          </span>
        </div>

        <div className="gap-12x flex flex-col">
          <div className="gap-4x flex flex-col">
            <p className="body-base text-font-default">
              آیا از قبل با این شخص حساب مالی دارید؟
            </p>
            <p className="body-base text-font-neutral">
              فقط مبلغ باقی‌مانده از قبل را وارد کنید.
            </p>
          </div>
          <RField
            name="side"
            Component={RadioGroup}
            options={[
              {
                value: "debtor",
                label: "این شخص به ما بدهکار است (از او طلب داریم)",
              },
              {
                value: "creditor",
                label: "ما به این شخص بدهکاریم (او از ما طلب دارد)",
              },
            ]}
            validate={validators.required}
          />
        </div>

        <div className="gap-16x flex flex-col">
          <RField
            name="amount"
            label="مبلغ مانده"
            placeholder={AMOUNT_PLACEHOLDER[side]}
            Component={TextInput}
            number
            validate={validators.required}
            Left={
              <span className="text-font-neutral body-base ps-4x">ریال</span>
            }
          />
          <RField
            name="date"
            label="تاریخ مبنای اول دوره (شمسی)"
            placeholder="تاریخ را انتخاب کنید"
            Component={CustomDatePicker}
            validate={validators.required}
            hasClear
            portal
          />
        </div>

        <ModalFooter
          onOpenChange={handleOpenChange}
          cancelButtonText="لغو و بازگشت"
          submitButtonText="ذخیره"
          isPending={isPending}
        />
      </RForm>
    </ResponsiveModal>
  );
}
