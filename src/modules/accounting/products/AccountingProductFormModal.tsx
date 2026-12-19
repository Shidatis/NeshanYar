"use client";

import { useAccountingWrite } from "@/modules/dashboard/subscription/useAccountingWrite";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import { RFieldRialTomanHint } from "@/modules/accounting/RialTomanHint";
import { useEffect, useRef } from "react";
import { useForm, useWatch } from "react-hook-form";
import Checkbox from "st/components/Form/Checkbox";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextInput from "st/components/Form/TextInput";
import Toggle from "st/components/Form/Toggle";
import { ResponsiveModal } from "st/components/Modal";
import { GetApi, SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useApiMutation } from "st/hooks/useApi";
import { formatNumber } from "st/utils/parser";
import {
  PRODUCT_SERVICE_OPTIONS,
  PRODUCT_UNIT_OPTIONS,
  type AccountingProduct,
} from "./products.types";

type FormValues = {
  name: string;
  isService: string | null;
  unit: string | null;
  purchaseUnit: string;
  stockUnitsPerPurchaseUnit: string;
  defaultSalePrice: string;
  isActive: boolean;
  hasInitialInventory: boolean;
};

const EMPTY_VALUES: FormValues = {
  name: "",
  isService: "false",
  unit: null,
  purchaseUnit: "",
  stockUnitsPerPurchaseUnit: "",
  defaultSalePrice: "",
  isActive: true,
  hasInitialInventory: false,
};

type CreatedProduct = Pick<
  AccountingProduct,
  "id" | "name" | "unit" | "purchaseUnit" | "defaultSalePrice" | "isService"
>;

type Props = {
  ref: ModalRefType;
  onCreated?: (product: CreatedProduct) => void;
  onCreatedWithInitialInventory?: (product: CreatedProduct) => void;
};

const toOptionalNumber = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : undefined;
};

export default function AccountingProductFormModal({
  ref,
  onCreated,
  onCreatedWithInitialInventory,
}: Props) {
  const canWrite = useAccountingWrite();
  const methods = useForm<FormValues>({ defaultValues: EMPTY_VALUES });
  const pendingInitialInventoryRef = useRef(false);
  const purchaseUnit = useWatch({
    control: methods.control,
    name: "purchaseUnit",
  });
  const stockUnitsPerPurchaseUnit = useWatch({
    control: methods.control,
    name: "stockUnitsPerPurchaseUnit",
  });
  const unit = useWatch({ control: methods.control, name: "unit" });
  const isService = useWatch({ control: methods.control, name: "isService" });

  const {
    isOpen,
    close,
    payload: product,
  } = useModalController<AccountingProduct>({
    ref,
    onOpen: () => {
      pendingInitialInventoryRef.current = false;
      methods.reset(EMPTY_VALUES);
    },
    onClose: () => {
      pendingInitialInventoryRef.current = false;
      methods.reset(EMPTY_VALUES);
    },
  });

  const isEdit = !!product;
  const isGoods = isService !== "true";
  const hasPurchaseUnit = !!(purchaseUnit ?? "").trim();

  useEffect(() => {
    if (isEdit || isGoods) return;
    methods.setValue("hasInitialInventory", false);
  }, [isEdit, isGoods, methods]);

  useEffect(() => {
    if (isGoods) return;
    if (purchaseUnit) methods.setValue("purchaseUnit", "");
    if (stockUnitsPerPurchaseUnit) {
      methods.setValue("stockUnitsPerPurchaseUnit", "");
    }
  }, [isGoods, purchaseUnit, stockUnitsPerPurchaseUnit, methods]);

  useEffect(() => {
    if (!isGoods || hasPurchaseUnit || !stockUnitsPerPurchaseUnit) return;
    methods.setValue("stockUnitsPerPurchaseUnit", "");
  }, [isGoods, hasPurchaseUnit, stockUnitsPerPurchaseUnit, methods]);

  useEffect(() => {
    if (!isOpen) return;
    if (!product) {
      methods.reset(EMPTY_VALUES);
      return;
    }
    methods.reset({
      name: product.name ?? "",
      isService: product.isService ? "true" : "false",
      unit: product.unit ?? null,
      purchaseUnit: product.purchaseUnit ?? "",
      stockUnitsPerPurchaseUnit:
        product.stockUnitsPerPurchaseUnit != null
          ? String(product.stockUnitsPerPurchaseUnit)
          : "",
      defaultSalePrice:
        product.defaultSalePrice != null
          ? String(product.defaultSalePrice)
          : "",
      isActive: product.isActive,
      hasInitialInventory: false,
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
      ...(!isEdit && isGoods ? [GetApi.accountingInventory.key] : []),
    ],
    onSuccess: (response, body) => {
      const openInitialInventory = pendingInitialInventoryRef.current;
      pendingInitialInventoryRef.current = false;
      close();

      if (isEdit) return;

      const id =
        (response as { data?: { id?: string }; id?: string })?.data?.id ??
        (response as { id?: string })?.id;
      if (id == null) return;

      const payloadBody = body as {
        name?: string;
        unit?: string;
        purchaseUnit?: string;
        defaultSalePrice?: number;
        isService?: boolean;
      };
      const created: CreatedProduct = {
        id: String(id),
        name: payloadBody.name ?? "",
        unit: payloadBody.unit ?? "",
        purchaseUnit:
          typeof payloadBody.purchaseUnit === "string"
            ? payloadBody.purchaseUnit
            : null,
        isService: payloadBody.isService === true,
        defaultSalePrice:
          typeof payloadBody.defaultSalePrice === "number"
            ? payloadBody.defaultSalePrice
            : null,
      };

      onCreated?.(created);
      if (openInitialInventory) onCreatedWithInitialInventory?.(created);
    },
  });

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
  };

  const handleSubmit = (values: FormValues) => {
    if (!values.isService || !values.unit) return;

    pendingInitialInventoryRef.current =
      !isEdit && isGoods && values.hasInitialInventory;

    const payload: Record<string, string | number | boolean> = {
      name: values.name,
      isService: values.isService === "true",
      unit: values.unit,
      isActive: isEdit ? values.isActive : true,
    };

    const purchaseUnitValue = isGoods ? values.purchaseUnit.trim() : "";
    if (purchaseUnitValue) payload.purchaseUnit = purchaseUnitValue;

    const stockUnits = toOptionalNumber(values.stockUnitsPerPurchaseUnit);
    if (purchaseUnitValue && stockUnits != null) {
      payload.stockUnitsPerPurchaseUnit = stockUnits;
    }

    const salePrice = toOptionalNumber(values.defaultSalePrice);
    if (salePrice != null) payload.defaultSalePrice = salePrice;

    mutate(payload);
  };

  const conversionCount = toOptionalNumber(stockUnitsPerPurchaseUnit ?? "");
  const showConversionPreview =
    isGoods &&
    hasPurchaseUnit &&
    conversionCount != null &&
    !!(unit ?? "").trim();

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalClassName="max-w-[700px]"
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
          <div className="gap-16x grid grid-cols-1 sm:grid-cols-2">
            <RField
              name="name"
              label="نام کالا یا خدمت"
              placeholder="مثال: میخ"
              Component={TextInput}
              validate={validators.required}
            />
            <RField
              name="isService"
              label="نوع"
              Component={ComboboxById}
              items={[...PRODUCT_SERVICE_OPTIONS]}
              placeholder="انتخاب نوع"
              hasClear={false}
              validate={validators.required}
              portal
            />
            <RField
              name="unit"
              label="واحد فروش (واحد انبار برای کالا)"
              Component={ComboboxById}
              items={[...PRODUCT_UNIT_OPTIONS]}
              placeholder="واحد را انتخاب کنید"
              validate={validators.required}
              portal
            />

            {isGoods ? (
              <>
                <RField
                  name="purchaseUnit"
                  label="واحد خرید"
                  placeholder="مثلا: ورق"
                  Component={TextInput}
                />
                <RField
                  name="stockUnitsPerPurchaseUnit"
                  label="در صورت تفاوت واحد فروش با واحد خرید پر شود"
                  placeholder="مثلا: 400"
                  Component={TextInput}
                  number
                  hasSeparator={false}
                  isDisabled={!hasPurchaseUnit}
                  validate={(value) =>
                    hasPurchaseUnit ? validators.required(value) : undefined
                  }
                />
              </>
            ) : null}

            <div className="gap-8x flex flex-col">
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
              <RFieldRialTomanHint name="defaultSalePrice" />
            </div>
          </div>
          {isEdit ? (
            <RField
              name="isActive"
              label="وضعیت"
              Component={Toggle}
              activeText="فعال"
              inactiveText="غیرفعال"
            />
          ) : null}
          {showConversionPreview ? (
            <div className="border-border-brand bg-surface-brandSubtle rounded-8r gap-4x p-12x flex flex-col border">
              <span className="body-base text-font-default">
                نحوه محاسبه موجودی
              </span>
              <span className="body-base text-font-brand">
                {`هر ${purchaseUnit.trim()} = ${formatNumber(conversionCount!, "en")} ${unit}`}
              </span>
            </div>
          ) : null}
          {!isEdit && isGoods ? (
            <>
              <div className="bg-border-subtle h-px w-full" />
              <div className="gap-8x flex flex-col">
                <RField
                  name="hasInitialInventory"
                  label="از قبل موجودی دارم"
                  Component={Checkbox}
                />
                <p className="text-font-accent body-base">
                  در صورتی که از قبل موجودی این کالا را دارید این گزینه را
                  انتخاب کنید تا بعد از ذخیره به فرآیند ثبت موجودی اولیه هدایت
                  شوید.
                </p>
              </div>
            </>
          ) : null}
        </div>
        <ModalFooter
          onOpenChange={handleOpenChange}
          cancelButtonText="لغو و بازگشت"
          submitButtonText="ذخیره"
          isPending={isPending}
          actionsEnd
          planLocked={!canWrite} planFeature="accounting"
            />
      </RForm>
    </ResponsiveModal>
  );
}
