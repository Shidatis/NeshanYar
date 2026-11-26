"use client";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import dynamic from "next/dynamic";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import RadioGroup from "st/components/Form/RadioGroup/RadioGroup";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextInput from "st/components/Form/TextInput";
import { ResponsiveModal } from "st/components/Modal";
import { SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { useApiMutation } from "st/hooks/useApi";
import { formatNumber } from "st/utils/parser";
import type { AccountingProduct } from "./products.types";

const CustomDatePicker = dynamic(
  () => import("st/components/Form/DatePicker/CustomDatePicker"),
  { ssr: false },
);

type StockMode = "none" | "has";

type FormValues = {
  stockMode: StockMode;
  quantity: string;
  unitPrice: string;
  baseDate: string;
};

const EMPTY_VALUES: FormValues = {
  stockMode: "has",
  quantity: "",
  unitPrice: "",
  baseDate: "",
};

type Props = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  product?: AccountingProduct | null;
};

const toNumber = (value: string) => {
  const n = Number(value.trim());
  return Number.isFinite(n) ? n : null;
};

export default function AccountingProductInitialInventoryModal({
  isOpen,
  onOpenChange,
  product = null,
}: Props) {
  const methods = useForm<FormValues>({ defaultValues: EMPTY_VALUES });
  const stockMode = useWatch({ control: methods.control, name: "stockMode" });
  const quantity = useWatch({ control: methods.control, name: "quantity" });
  const unitPrice = useWatch({ control: methods.control, name: "unitPrice" });
  const hasStock = stockMode === "has";

  const qty = toNumber(quantity ?? "");
  const price = toNumber(unitPrice ?? "");
  const total = hasStock && qty != null && price != null ? qty * price : null;

  useEffect(() => {
    if (!isOpen) return;
    methods.reset(EMPTY_VALUES);
  }, [isOpen, product?.id, methods]);

  const { mutate, isPending } = useApiMutation({
    url: SendApi.createAccountingProductInitialInventory(product?.id ?? ""),
    method: "POST",
    successMessage: "موجودی اولیه با موفقیت ثبت شد",
    onSuccess: () => {
      onOpenChange(false);
      methods.reset(EMPTY_VALUES);
    },
  });

  const handleOpenChange = (open: boolean) => {
    if (!open) methods.reset(EMPTY_VALUES);
    onOpenChange(open);
  };

  const handleSubmit = (values: FormValues) => {
    if (!product) return;

    if (values.stockMode === "none") {
      mutate(
        { hasInitialInventory: false },
        SendApi.createAccountingProductInitialInventory(product.id),
      );
      return;
    }

    mutate(
      {
        hasInitialInventory: true,
        quantity: toNumber(values.quantity),
        unitPrice: toNumber(values.unitPrice),
        baseDate: values.baseDate,
      },
      SendApi.createAccountingProductInitialInventory(product.id),
    );
  };

  const unitLabel = product?.unit || "عدد";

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

        <div className="gap-12x flex flex-col">
          <div className="gap-4x flex flex-col">
            <p className="body-base text-font-default">
              آیا از قبل موجودی این کالا را دارید؟
            </p>
            <p className="body-base text-font-neutral">
              مقدار و بهای تهیه کالا در تاریخ شروع حسابداری را وارد کنید.
            </p>
          </div>
          <RField
            name="stockMode"
            Component={RadioGroup}
            options={[
              { value: "none", label: "موجودی اولیه ندارم" },
              { value: "has", label: "از قبل موجودی دارم" },
            ]}
            validate={validators.required}
          />
        </div>

        {hasStock ? (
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
                name="unitPrice"
                label="قیمت هر واحد"
                placeholder="قیمت هر واحد از محصول"
                Component={TextInput}
                number
                validate={validators.required}
                Left={
                  <span className="text-font-neutral body-base ps-4x">
                    ریال
                  </span>
                }
              />
            </div>
            <RField
              name="baseDate"
              label="تاریخ مبنای اول دوره (شمسی)"
              placeholder="تاریخ را انتخاب کنید"
              Component={CustomDatePicker}
              validate={validators.required}
              hasClear
              portal
            />
            <div className="bg-surface-default border-border-subtle rounded-8r  p-16x flex items-center justify-between border-t">
              <span className="heading-6 text-font-neutral">
                مجموع قیمت موجودی
              </span>
              <span className="body-md text-font-brand">
                {total == null ? "مبلغ" : `${formatNumber(total, "en")} تومان`}
              </span>
            </div>
          </div>
        ) : null}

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
