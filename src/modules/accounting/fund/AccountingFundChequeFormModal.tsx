"use client";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import { RFieldRialTomanHint } from "@/modules/accounting/RialTomanHint";
import CustomDatePicker from "st/components/Form/DatePicker/CustomDatePicker";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import Combobox, { type ComboOption } from "st/components/Form/Combobox/Combobox";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import ComboboxData from "st/components/Form/ComboboxData";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import { jalaliToYmd } from "st/components/Form/RulerDatePicker/jalali";
import TextInput from "st/components/Form/TextInput";
import { ResponsiveModal } from "st/components/Modal";
import { GetApi, SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useApiMutation } from "st/hooks/useApi";
import {
  CHEQUE_TYPE_FORM_OPTIONS,
  type AccountingCheque,
  type ChequeType,
  type CreateChequeBody,
} from "./cheques.types";

type FormValues = {
  party: ComboOption | null;
  type: string | null;
  chequeBook: ComboOption | null;
  freeLeaf: ComboOption | null;
  number: string;
  sayadId: string;
  bankName: string;
  amount: string;
  dueDate: string;
};

const EMPTY_VALUES: FormValues = {
  party: null,
  type: "received",
  chequeBook: null,
  freeLeaf: null,
  number: "",
  sayadId: "",
  bankName: "",
  amount: "",
  dueDate: "",
};

const toNumber = (value: string) => {
  const n = Number(String(value).replace(/,/g, "").trim());
  return Number.isFinite(n) ? n : null;
};

const validateSayadId = (value: string) => {
  const trimmed = value?.trim() ?? "";
  if (!trimmed) return;
  if (!/^\d{16}$/.test(trimmed)) {
    return "شناسه صیادی باید ۱۶ رقم باشد";
  }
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

const toFormValues = (cheque?: AccountingCheque | null): FormValues => {
  if (!cheque) return EMPTY_VALUES;
  return {
    party:
      cheque.partyId != null
        ? {
            id: cheque.partyId,
            label: cheque.partyName?.trim() || String(cheque.partyId),
          }
        : null,
    type: cheque.type ?? "received",
    chequeBook: null,
    freeLeaf: null,
    number: cheque.number ?? "",
    sayadId: cheque.sayadId ?? "",
    bankName: cheque.bankName ?? "",
    amount: cheque.amount != null ? String(cheque.amount) : "",
    dueDate: toPickerDate(cheque.dueDate),
  };
};

export default function AccountingFundChequeFormModal({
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

  const isEdit = !!cheque;
  const chequeId = cheque?.id ?? "";

  const selectedType = useWatch({ control: methods.control, name: "type" });
  const selectedChequeBook = useWatch({
    control: methods.control,
    name: "chequeBook",
  });
  const isIssued =
    (isEdit ? (cheque?.type ?? selectedType) : selectedType) === "issued";

  useEffect(() => {
    if (!isOpen) return;
    methods.reset(isEdit ? toFormValues(cheque) : EMPTY_VALUES);
  }, [isOpen, isEdit, cheque, methods]);

  useEffect(() => {
    if (!isOpen || isEdit) return;
    if (selectedType !== "issued") {
      methods.setValue("chequeBook", null);
      methods.setValue("freeLeaf", null);
    }
  }, [isOpen, isEdit, selectedType, methods]);

  useEffect(() => {
    if (!isOpen) return;
    methods.setValue("freeLeaf", null);
  }, [isOpen, selectedChequeBook?.id, methods]);

  const { mutate, isPending } = useApiMutation({
    url: isEdit
      ? SendApi.editAccountingCheque(chequeId)
      : SendApi.createAccountingCheque,
    method: isEdit ? "PATCH" : "POST",
    successMessage: isEdit
      ? "چک با موفقیت ویرایش شد"
      : "چک با موفقیت ثبت شد",
    invalidateQueries: [
      GetApi.accountingCheques.key,
      GetApi.accountingFundSummary.key,
      GetApi.accountingChequeBooks.key,
    ],
    onSuccess: () => {
      close();
    },
  });

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
  };

  const handleSubmit = (values: FormValues) => {
    if (!values.party?.id || !values.type || !values.dueDate) return;

    const lockedType = (
      isEdit ? (cheque?.type ?? values.type) : values.type
    ) as ChequeType;

    if (lockedType === "issued") {
      if (!values.chequeBook?.id || !values.freeLeaf?.id) return;
    }

    const amount = toNumber(values.amount);
    if (amount == null) return;

    const body: CreateChequeBody = {
      type: lockedType,
      number: values.number.trim(),
      bankName: values.bankName.trim(),
      amount,
      dueDate: values.dueDate,
      partyId: String(values.party.id),
    };

    const sayadId = values.sayadId.trim();
    if (sayadId) body.sayadId = sayadId;

    // Issued: chequeBook / freeLeaf body keys TBD when leaf API is ready

    if (isEdit) {
      mutate(body, SendApi.editAccountingCheque(chequeId));
      return;
    }

    mutate(body);
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalClassName="max-w-[700px]"
      modalName="accounting-fund-cheque-form"
    >
      <RForm
        methods={methods}
        onSubmit={handleSubmit}
        className="gap-24x flex flex-col"
      >
        <ModalHeader
          title={isEdit ? "ویرایش چک" : "ثبت چک"}
          description={
            isEdit
              ? "اطلاعات چک را ویرایش کنید."
              : "اطلاعات چک را وارد کنید."
          }
          onOpenChange={handleOpenChange}
        />
        <div className="gap-16x flex flex-col">
          <ComboboxData
            url={GetApi.accountingParties.url}
            queryKey={[...GetApi.accountingParties.key, "cheque-party"]}
            datakey="data.items"
            id="id"
            label="name"
            hasPagination
          >
            <RField
              name="party"
              label="شخص"
              Component={Combobox}
              placeholder="شخص را جستجو کنید یا اضافه کنید"
              canSearch
              portal
              validate={validators.required}
            />
          </ComboboxData>
          <div className="gap-16x grid grid-cols-1 sm:grid-cols-2">
            <RField
              name="type"
              label="نوع چک"
              Component={ComboboxById}
              items={[...CHEQUE_TYPE_FORM_OPTIONS]}
              placeholder="نوع چک را انتخاب کنید"
              hasClear={false}
              validate={validators.required}
              portal
              isDisabled={isEdit}
            />
            {isIssued ? (
              <>
                <ComboboxData
                  url={GetApi.accountingChequeBooks.url}
                  queryKey={[
                    ...GetApi.accountingChequeBooks.key,
                    "cheque-form",
                  ]}
                  datakey="data"
                  id="id"
                  label="title"
                  hasPagination
                >
                  <RField
                    name="chequeBook"
                    label="دسته چک"
                    Component={Combobox}
                    placeholder="دسته‌چک را انتخاب کنید"
                    canSearch
                    portal
                    validate={validators.required}
                  />
                </ComboboxData>
                <RField
                  name="freeLeaf"
                  label="شماره برگه آزاد"
                  Component={Combobox}
                  placeholder={
                    selectedChequeBook?.id
                      ? "شماره برگه را انتخاب کنید"
                      : "ابتدا دسته‌چک را انتخاب کنید"
                  }
                  items={[]}
                  canSearch
                  portal
                  isDisabled={!selectedChequeBook?.id}
                  validate={validators.required}
                />
              </>
            ) : null}
            <RField
              name="number"
              label="شماره چک"
              placeholder="شماره چک را وارد کنید"
              Component={TextInput}
              validate={validators.required}
            />
            <RField
              name="sayadId"
              label="شناسه صیادی (۱۶ رقم)"
              placeholder="شناسه ۱۶ رقمی"
              Component={TextInput}
              number
              hasSeparator={false}
              maxLength={16}
              validate={validateSayadId}
            />
            <RField
              name="bankName"
              label="نام بانک"
              placeholder="نام بانک را وارد کنید"
              Component={TextInput}
              validate={validators.required}
            />
            <div className="gap-8x flex flex-col">
              <RField
                name="amount"
                label="مبلغ"
                placeholder="مبلغ چک را وارد کنید"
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
              name="dueDate"
              label="تاریخ سررسید"
              placeholder="تاریخ را انتخاب کنید"
              Component={CustomDatePicker}
              validate={validators.required}
              hasClear
              portal
            />
          </div>
        </div>
        <ModalFooter
          onOpenChange={handleOpenChange}
          cancelButtonText="لغو و بازگشت"
          submitButtonText={isEdit ? "ذخیره تغییرات" : "ثبت چک"}
          isPending={isPending}
        />
      </RForm>
    </ResponsiveModal>
  );
}
