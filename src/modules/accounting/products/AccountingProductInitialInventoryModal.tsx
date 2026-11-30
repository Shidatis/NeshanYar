"use client";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import dynamic from "next/dynamic";
import { useForm, useWatch } from "react-hook-form";
import { ymdToJalali } from "st/components/Form/RulerDatePicker/jalali";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextInput from "st/components/Form/TextInput";
import { ResponsiveModal } from "st/components/Modal";
import { SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useApiMutation } from "st/hooks/useApi";
import { formatNumber } from "st/utils/parser";
import type { AccountingProduct } from "./products.types";

const CustomDatePicker = dynamic(
  () => import("st/components/Form/DatePicker/CustomDatePicker"),
  { ssr: false },
);

type FormValues = {
  quantity: string;
  unitCost: string;
  date: string;
};

type InventoryPayload = Pick<AccountingProduct, "id" | "name" | "unit">;

const EMPTY_VALUES: FormValues = {
  quantity: "",
  unitCost: "",
  date: "",
};

type Props = {
  ref: ModalRefType;
};

const toNumber = (value: string) => {
  const n = Number(value.trim());
  return Number.isFinite(n) ? n : null;
};

const toJalaliYmd = (ymd: string) => {
  const { year, month, day } = ymdToJalali(ymd);
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
};

export default function AccountingProductInitialInventoryModal({
  ref,
}: Props) {
  const methods = useForm<FormValues>({
    defaultValues: EMPTY_VALUES,
  });
  const quantity = useWatch({ control: methods.control, name: "quantity" });
  const unitCost = useWatch({ control: methods.control, name: "unitCost" });

  const qty = toNumber(quantity ?? "");
  const cost = toNumber(unitCost ?? "");
  const total = qty != null && cost != null ? qty * cost : null;

  const { isOpen, close, payload: product } =
    useModalController<InventoryPayload>({
      ref,
      onOpen: () => methods.reset(EMPTY_VALUES),
      onClose: () => methods.reset(EMPTY_VALUES),
    });

  const { mutate, isPending } = useApiMutation({
    url: SendApi.createAccountingProductOpeningStock(product?.id ?? ""),
    method: "POST",
    successMessage: "موجودی اولیه با موفقیت ثبت شد",
    onSuccess: () => {
      close();
    },
  });

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
  };

  const handleSubmit = (values: FormValues) => {
    if (!product) return;

    const quantityValue = toNumber(values.quantity);
    const unitCostValue = toNumber(values.unitCost);
    if (quantityValue == null || unitCostValue == null || !values.date) return;

    mutate(
      {
        date: toJalaliYmd(values.date),
        quantity: quantityValue,
        unitCost: unitCostValue,
      },
      SendApi.createAccountingProductOpeningStock(product.id),
    );
  };

  const unitLabel = product?.unit || "تعداد";

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalClassName="max-w-[600px]"
      modalName="accounting-product-initial-inventory"
    >
      <RForm
        methods={methods}
        onSubmit={handleSubmit}
        className="gap-24x flex flex-col"
      >
        <ModalHeader
          title="ثبت موجودی اولیه"
          description="موجودی اولیه محصول را وارد کنید"
          onOpenChange={handleOpenChange}
        />

        <div className="bg-surface-brandSubtle rounded-8r gap-4x p-12x flex flex-col">
          <span className="body-base text-font-neutral">نام کالا یا خدمت</span>
          <span className="body-base text-font-brand">
            {product?.name || "—"}
          </span>
        </div>

        <div className="gap-16x flex flex-col">
          <div className="gap-16x grid grid-cols-1 md:grid-cols-2">
            <RField
              name="quantity"
              label="مقدار موجودی اولیه"
              placeholder="تعداد را وارد کنید"
              Component={TextInput}
              number
              hasSeparator={false}
              validate={validators.required}
              Left={
                <span className="text-font-neutral body-base ps-4x">
                  {unitLabel}
                </span>
              }
            />
            <RField
              name="unitCost"
              label="قیمت هر واحد"
              placeholder="قیمت هر واحد از محصول"
              Component={TextInput}
              number
              validate={validators.required}
              Left={
                <span className="text-font-neutral body-base ps-4x">ریال</span>
              }
            />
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
          <div className="bg-surface-default border-border-subtle rounded-8r p-16x flex items-center justify-between border-t">
            <span className="heading-6 text-font-neutral">
              مجموع قیمت موجودی
            </span>
            <span className="body-md text-font-brand">
              {total == null ? "مبلغ" : `${formatNumber(total, "en")} تومان`}
            </span>
          </div>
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
