"use client";

import { useAccountingWrite } from "@/modules/dashboard/subscription/useAccountingWrite";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import { toPlainAccountingNumber } from "@/modules/accounting/accountingNumbers";
import { RFieldRialTomanHint } from "@/modules/accounting/RialTomanHint";
import CustomDatePicker from "st/components/Form/DatePicker/CustomDatePicker";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import {
  jalaliToYmd,
  ymdToJalali,
} from "st/components/Form/RulerDatePicker/jalali";
import TextInput from "st/components/Form/TextInput";
import { ResponsiveModal } from "st/components/Modal";
import Spinner from "st/components/Spinner";
import { GetApi, SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import {
  FUND_ACCOUNT_TYPE_OPTIONS,
  type AccountingFundAccount,
  type CreateFundAccountBody,
  type FundAccountType,
} from "./fund.types";

type FormValues = {
  name: string;
  type: string | null;
  openingBalance: string;
  openingBalanceDate: string;
};

const EMPTY_VALUES: FormValues = {
  name: "",
  type: "bank",
  openingBalance: "",
  openingBalanceDate: "",
};

type AccountDetailResponse =
  | AccountingFundAccount
  | { data: AccountingFundAccount };

const unwrapAccount = (response?: AccountDetailResponse | null) => {
  if (!response) return null;
  return "data" in response ? response.data : response;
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

const toFormValues = (account?: AccountingFundAccount | null): FormValues => {
  if (!account) return EMPTY_VALUES;
  const openingBalance =
    account.openingBalance ?? account.balance ?? null;
  return {
    name: account.name ?? "",
    type: account.type ?? "bank",
    openingBalance: toPlainAccountingNumber(openingBalance),
    openingBalanceDate: toPickerDate(account.openingBalanceDate),
  };
};

export default function AccountingFundAccountFormModal({
  ref,
}: {
  ref: ModalRefType;
}) {
  const canWrite = useAccountingWrite();
  const methods = useForm<FormValues>({ defaultValues: EMPTY_VALUES });

  const {
    isOpen,
    close,
    payload: account,
  } = useModalController<AccountingFundAccount>({
    ref,
    onOpen: () => methods.reset(EMPTY_VALUES),
    onClose: () => methods.reset(EMPTY_VALUES),
  });

  const isEdit = !!account;
  const accountId = account?.id ?? "";
  const detailKey = GetApi.accountingFundAccount.key(accountId);

  const { data: detailResponse, isLoading: isDetailLoading } =
    useApiQuery<AccountDetailResponse>({
      url: GetApi.accountingFundAccount.url(accountId),
      queryKey: detailKey,
      queryOptions: { enabled: isOpen && isEdit && !!accountId },
    });

  const detailAccount = unwrapAccount(detailResponse) ?? account;

  useEffect(() => {
    if (!isOpen) return;
    if (!isEdit) {
      methods.reset(EMPTY_VALUES);
      return;
    }
    if (!detailAccount) return;
    methods.reset(toFormValues(detailAccount));
  }, [isOpen, isEdit, detailAccount, methods]);

  const { mutate, isPending } = useApiMutation({
    url: isEdit
      ? SendApi.editAccountingFundAccount(accountId)
      : SendApi.createAccountingFundAccount,
    method: isEdit ? "PATCH" : "POST",
    successMessage: isEdit
      ? "حساب با موفقیت ویرایش شد"
      : "حساب با موفقیت افزوده شد",
    invalidateQueries: [
      GetApi.accountingFundAccounts.key,
      GetApi.accountingFundSummary.key,
      ...(isEdit ? [detailKey] : []),
    ],
    onSuccess: () => {
      close();
    },
  });

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
  };

  const handleSubmit = (values: FormValues) => {
    if (!values.type || !values.openingBalanceDate) return;

    const openingBalance = toNumber(values.openingBalance);
    if (openingBalance == null) return;

    const body: CreateFundAccountBody = {
      name: values.name.trim(),
      type: values.type as FundAccountType,
      openingBalance,
      openingBalanceDate: toJalaliYmd(values.openingBalanceDate),
    };

    if (isEdit) {
      mutate(body, SendApi.editAccountingFundAccount(accountId));
      return;
    }

    mutate(body);
  };

  const showDetailLoading = isOpen && isEdit && isDetailLoading;

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalClassName="max-w-[600px]"
      modalName="accounting-fund-account-form"
    >
      <RForm
        methods={methods}
        onSubmit={handleSubmit}
        className="gap-24x flex flex-col"
      >
        <ModalHeader
          title={isEdit ? "ویرایش حساب" : "افزودن حساب"}
          description={
            isEdit
              ? "اطلاعات حساب را ویرایش کنید"
              : "حساب مورد نظر را وارد کنید"
          }
          onOpenChange={handleOpenChange}
        />
        {showDetailLoading ? (
          <div className="py-48x flex items-center justify-center">
            <Spinner />
          </div>
        ) : (
          <>
            <div className="gap-16x flex flex-col">
              <RField
                name="name"
                label="نام حساب"
                placeholder="مثال: بانک سامان"
                Component={TextInput}
                validate={validators.required}
              />
              <RField
                name="type"
                label="نوع حساب"
                Component={ComboboxById}
                items={[...FUND_ACCOUNT_TYPE_OPTIONS]}
                placeholder="نوع حساب را انتخاب کنید"
                hasClear={false}
                validate={validators.required}
                portal
              />
              <div className="gap-8x flex flex-col">
                <RField
                  name="openingBalance"
                  label="موجودی اولیه"
                  placeholder="موجودی اولیه حساب"
                  Component={TextInput}
                  number
                  validate={validators.required}
                  Left={
                    <span className="text-font-neutral body-base ps-4x">
                      ریال
                    </span>
                  }
                />
                <RFieldRialTomanHint name="openingBalance" />
              </div>
              <RField
                name="openingBalanceDate"
                label="تاریخ شروع"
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
              submitButtonText="ذخیره حساب"
              isPending={isPending}
              planLocked={!canWrite} planFeature="accounting"
          />
          </>
        )}
      </RForm>
    </ResponsiveModal>
  );
}
