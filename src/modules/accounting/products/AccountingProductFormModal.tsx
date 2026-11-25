"use client";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextInput from "st/components/Form/TextInput";
import { ResponsiveModal } from "st/components/Modal";
import { GetApi, SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { useApiMutation } from "st/hooks/useApi";
import {
  PRODUCT_TYPE_META,
  PRODUCT_UNIT_OPTIONS,
  type AccountingProduct,
  type ProductType,
} from "./products.types";

const TYPE_OPTIONS = Object.entries(PRODUCT_TYPE_META).map(([id, { label }]) => ({
  id,
  label,
}));

type FormValues = {
  name: string;
  type: ProductType | null;
  unit: string | null;
  saleUnit: string;
  conversionRatio: string;
  defaultSalePrice: string;
};

const EMPTY_VALUES: FormValues = {
  name: "",
  type: "goods",
  unit: null,
  saleUnit: "",
  conversionRatio: "",
  defaultSalePrice: "",
};

type Props = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  product?: AccountingProduct | null;
};

const toOptionalNumber = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : null;
};

export default function AccountingProductFormModal({
  isOpen,
  onOpenChange,
  product = null,
}: Props) {
  const isEdit = !!product;
  const methods = useForm<FormValues>({ defaultValues: EMPTY_VALUES });

  useEffect(() => {
    if (!isOpen) return;
    if (!product) {
      methods.reset(EMPTY_VALUES);
      return;
    }
    methods.reset({
      name: product.name ?? "",
      type: product.type ?? "goods",
      unit: product.unit ?? null,
      saleUnit: product.saleUnit ?? "",
      conversionRatio:
        product.conversionRatio != null ? String(product.conversionRatio) : "",
      defaultSalePrice:
        product.defaultSalePrice != null
          ? String(product.defaultSalePrice)
          : "",
    });
  }, [isOpen, product, methods]);

  const { mutate, isPending } = useApiMutation({
    url: isEdit
      ? SendApi.editAccountingProduct(product!.id)
      : SendApi.createAccountingProduct,
    method: isEdit ? "PATCH" : "POST",
    successMessage: isEdit
      ? "کالا یا خدمت با موفقیت ویرایش شد"
      : "کالا یا خدمت با موفقیت افزوده شد",
    invalidateQueries: [
      GetApi.accountingProducts.key,
      GetApi.accountingProductsSummary.key,
    ],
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
    if (!values.type || !values.unit) return;
    mutate({
      name: values.name,
      type: values.type,
      unit: values.unit,
      saleUnit: values.saleUnit.trim() || null,
      conversionRatio: toOptionalNumber(values.conversionRatio),
      defaultSalePrice: toOptionalNumber(values.defaultSalePrice),
    });
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalClassName="w-[600px]"
      modalName="accounting-product-form"
    >
      <RForm
        methods={methods}
        onSubmit={handleSubmit}
        className="gap-24x flex flex-col"
      >
        <ModalHeader
          title={isEdit ? "ویرایش کالا یا خدمت" : "افزودن کالا یا خدمت"}
          description={
            isEdit
              ? "اطلاعات کالا یا خدمت را ویرایش کنید."
              : "اطلاعات کالا یا خدمت را وارد کنید."
          }
          onOpenChange={handleOpenChange}
        />
        <div className="gap-16x flex flex-col">
          <RField
            name="name"
            label="نام کالا یا خدمت"
            placeholder="مثال: میخ"
            Component={TextInput}
            validate={validators.required}
          />
          <div className="gap-16x grid grid-cols-1 sm:grid-cols-2">
            <RField
              name="type"
              label="نوع"
              Component={ComboboxById}
              items={TYPE_OPTIONS}
              placeholder="انتخاب نوع"
              hasClear={false}
              validate={validators.required}
              portal
            />
            <RField
              name="unit"
              label="واحد خرید (واحد انبار برای کالا)"
              Component={ComboboxById}
              items={[...PRODUCT_UNIT_OPTIONS]}
              placeholder="واحد را انتخاب کنید"
              validate={validators.required}
              portal
            />
          </div>
          <div className="gap-16x grid grid-cols-1 sm:grid-cols-2">
            <RField
              name="saleUnit"
              label="واحد فروش (اختیاری)"
              placeholder="مثلا: ورق"
              Component={TextInput}
            />
            <RField
              name="conversionRatio"
              label="نسبت واحد خرید به فروش"
              placeholder="مثلا: 400"
              Component={TextInput}
              number
              hasSeparator={false}
            />
          </div>
          <RField
            name="defaultSalePrice"
            label="قیمت فروش پیش‌فرض — اختیاری"
            placeholder="در صورت نیاز وارد کنید"
            Component={TextInput}
            number
            Left={
              <span className="text-font-neutral body-base ps-4x">ریال</span>
            }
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
