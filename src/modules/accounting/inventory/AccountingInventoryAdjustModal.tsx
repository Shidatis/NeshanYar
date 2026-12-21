"use client";

import { useAccountingWrite } from "@/modules/dashboard/subscription/useAccountingWrite";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import { useForm } from "react-hook-form";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import TextInput from "st/components/Form/TextInput";
import { ResponsiveModal } from "st/components/Modal";
import { GetApi, SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useApiMutation } from "st/hooks/useApi";
import { formatNumber } from "st/utils/parser";
import type { AccountingInventoryItem } from "./inventory.types";

type FormValues = {
  newQuantity: string;
  reason: string;
  description: string;
};

const EMPTY_VALUES: FormValues = {
  newQuantity: "",
  reason: "",
  description: "",
};

const toNumber = (value: string) => {
  const trimmed = value.replace(/,/g, "").trim();
  if (!trimmed) return null;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : null;
};

const formatQuantity = (value?: number | null) =>
  value == null ? "—" : formatNumber(value, "en");

export default function AccountingInventoryAdjustModal({
  ref,
}: {
  ref: ModalRefType;
}) {
  const canWrite = useAccountingWrite();
  const methods = useForm<FormValues>({ defaultValues: EMPTY_VALUES });
  const { isOpen, close, payload: product } =
    useModalController<AccountingInventoryItem>({
      ref,
      onOpen: () => methods.reset(EMPTY_VALUES),
      onClose: () => methods.reset(EMPTY_VALUES),
    });

  const productId = product?.id ?? "";

  const { mutate, isPending } = useApiMutation({
    url: SendApi.adjustAccountingInventory(productId),
    method: "POST",
    successMessage: "موجودی با موفقیت اصلاح شد",
    invalidateQueries: [
      GetApi.accountingInventory.key,
      GetApi.accountingInventoryMovements.key(productId),
    ],
    onSuccess: () => close(),
  });

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
  };

  const validateNewQuantity = (value: string) => {
    const required = validators.required(value);
    if (required) return required;
    const quantity = toNumber(value);
    if (quantity == null || quantity < 0) {
      return "موجودی واقعی جدید باید عددی بزرگ‌تر یا مساوی صفر باشد";
    }
  };

  const handleSubmit = (values: FormValues) => {
    if (!product) return;
    const newQuantity = toNumber(values.newQuantity);
    if (newQuantity == null || newQuantity < 0) return;
    mutate(
      {
        reason: values.reason.trim(),
        description: values.description.trim(),
        newQuantity,
      },
      SendApi.adjustAccountingInventory(product.id),
    );
  };

  const stockLabel = [
    formatQuantity(product?.quantity),
    product?.unit?.trim(),
  ]
    .filter((part) => part && part !== "—")
    .join(" ");

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalClassName="max-w-[600px]"
      modalName="accounting-inventory-adjust"
    >
      <RForm
        methods={methods}
        onSubmit={handleSubmit}
        className="gap-24x flex flex-col"
      >
        <ModalHeader
          title="اصلاح موجودی"
          description="موجودی محصول را در انبار اصلاح کنید"
          onOpenChange={handleOpenChange}
        />

        <div className="bg-surface-brandSubtle rounded-8r gap-12x p-12x grid grid-cols-1 sm:grid-cols-2">
          <p className="body-base">
            <span className="text-font-neutral">نام محصول: </span>
            <span className="text-font-brand">{product?.name || "—"}</span>
          </p>
          <p className="body-base">
            <span className="text-font-neutral">موجودی فعلی: </span>
            <span className="text-font-brand">{stockLabel || "—"}</span>
          </p>
        </div>

        <div className="gap-16x flex flex-col">
          <RField
            name="newQuantity"
            label="موجودی واقعی جدید"
            placeholder="موجودی واقعی جدید را وارد کنید"
            Component={TextInput}
            number
            hasDecimal
            hasSeparator={false}
            validate={validateNewQuantity}
          />
          <RField
            name="reason"
            label="علت"
            placeholder="علت ثبت را وارد کنید"
            Component={TextInput}
          />
          <RField
            name="description"
            label="توضیحات"
            placeholder="توضیحات را وارد کنید"
            Component={TextAreaInput}
          />
        </div>

        <ModalFooter
          onOpenChange={handleOpenChange}
          cancelButtonText="لغو و بازگشت"
          submitButtonText="اصلاح موجودی"
          isPending={isPending}
          planLocked={!canWrite} planFeature="accounting"
          />
      </RForm>
    </ResponsiveModal>
  );
}
