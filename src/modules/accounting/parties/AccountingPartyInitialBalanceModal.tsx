"use client";

import { useAccountingWrite } from "@/modules/dashboard/subscription/useAccountingWrite";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import { toPlainAccountingNumber } from "@/modules/accounting/accountingNumbers";
import { RFieldRialTomanHint } from "@/modules/accounting/RialTomanHint";
import CustomDatePicker from "st/components/Form/DatePicker/CustomDatePicker";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import RadioGroup from "st/components/Form/RadioGroup/RadioGroup";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextInput from "st/components/Form/TextInput";
import { ResponsiveModal } from "st/components/Modal";
import {
  jalaliToYmd,
  ymdToJalali,
} from "st/components/Form/RulerDatePicker/jalali";
import Spinner from "st/components/Spinner";
import { GetApi, SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import type { AccountingParty } from "./parties.types";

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

export type PartyOpeningBalance = {
  exists: boolean;
  date?: string | null;
  amount?: number | string | null;
  side?: OpeningSide | string | null;
  debit?: string | null;
  credit?: string | null;
};

type OpeningBalanceResponse =
  | PartyOpeningBalance
  | { data: PartyOpeningBalance };

const unwrapOpeningBalance = (response?: OpeningBalanceResponse | null) => {
  if (!response) return null;
  if ("exists" in response) return response;
  if ("data" in response) return response.data ?? null;
  return null;
};

const toNumber = (value: string) => {
  const n = Number(String(value).replace(/,/g, "").trim());
  return Number.isFinite(n) ? n : null;
};

const toJalaliYmd = (ymd: string) => {
  const { year, month, day } = ymdToJalali(ymd);
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
};

/** DatePicker stores gregorian `YYYY-MM-DD`; API may return jalali or gregorian. */
const toPickerDate = (date?: string | null) => {
  if (!date) return "";
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date.trim());
  if (!match) return date;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1700) return jalaliToYmd({ year, month, day });
  return date;
};

const toFormValues = (balance?: PartyOpeningBalance | null): FormValues => {
  if (!balance?.exists) return EMPTY_VALUES;
  const side =
    balance.side === "creditor" || balance.side === "debtor"
      ? balance.side
      : "debtor";
  return {
    side,
    amount: toPlainAccountingNumber(balance.amount),
    date: toPickerDate(balance.date),
  };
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
  const canWrite = useAccountingWrite();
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

  const partyId = party?.id ?? "";
  const openingBalanceKey = GetApi.accountingPartyOpeningBalance.key(partyId);

  const { data, isLoading, isFetching } = useApiQuery<OpeningBalanceResponse>({
    url: GetApi.accountingPartyOpeningBalance.url(partyId),
    queryKey: openingBalanceKey,
    queryOptions: { enabled: isOpen && !!partyId },
  });

  const openingBalance = unwrapOpeningBalance(data);

  useEffect(() => {
    if (!isOpen || !partyId || isLoading || isFetching) return;
    methods.reset(toFormValues(openingBalance));
  }, [isOpen, partyId, isLoading, isFetching, openingBalance, methods]);

  const { mutate, isPending } = useApiMutation({
    url: SendApi.createAccountingPartyOpeningBalance(partyId),
    method: "POST",
    successMessage: "بدهکاری - بستانکاری اولیه با موفقیت ثبت شد",
    invalidateQueries: [openingBalanceKey],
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

  const showLoading = isOpen && !!partyId && (isLoading || isFetching);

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

        {showLoading ? (
          <div className="py-48x flex items-center justify-center">
            <Spinner />
          </div>
        ) : (
          <>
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
              <div className="gap-8x flex flex-col">
                <RField
                  name="amount"
                  label="مبلغ مانده"
                  placeholder={AMOUNT_PLACEHOLDER[side]}
                  Component={TextInput}
                  number
                  validate={validators.required}
                  Left={
                    <span className="text-font-neutral body-base ps-4x">
                      ریال
                    </span>
                  }
                />
                <RFieldRialTomanHint name="amount" />
              </div>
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
              planLocked={!canWrite} planFeature="accounting"
          />
          </>
        )}
      </RForm>
    </ResponsiveModal>
  );
}
