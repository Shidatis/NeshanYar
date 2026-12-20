"use client";

import { useAccountingWrite } from "@/modules/dashboard/subscription/useAccountingWrite";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import { toPlainAccountingNumber } from "@/modules/accounting/accountingNumbers";
import { RFieldRialTomanHint } from "@/modules/accounting/RialTomanHint";
import CustomDatePicker from "st/components/Form/DatePicker/CustomDatePicker";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import {
  jalaliToYmd,
  ymdToJalali,
} from "st/components/Form/RulerDatePicker/jalali";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextInput from "st/components/Form/TextInput";
import { ResponsiveModal } from "st/components/Modal";
import Spinner from "st/components/Spinner";
import { GetApi, SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import { formatNumber } from "st/utils/parser";
import {
  toFiniteNumber,
  type AccountingProduct,
  type AccountingProductOpeningStock,
} from "./products.types";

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

const toNumber = (value: string) => toFiniteNumber(value);

const toJalaliYmd = (ymd: string) => {
  const { year, month, day } = ymdToJalali(ymd);
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
};

type OpeningStockResponse =
  | AccountingProductOpeningStock
  | { data?: AccountingProductOpeningStock | null };

const unwrapOpeningStock = (
  response?: OpeningStockResponse | null,
): AccountingProductOpeningStock | null => {
  if (!response) return null;
  if ("data" in response) return response.data ?? null;
  return response as AccountingProductOpeningStock;
};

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

const toFormValues = (
  stock?: AccountingProductOpeningStock | null,
): FormValues => {
  if (
    !stock ||
    (stock.quantity == null && stock.unitCost == null && !stock.date)
  ) {
    return EMPTY_VALUES;
  }
  return {
    quantity: toPlainAccountingNumber(stock.quantity),
    unitCost: toPlainAccountingNumber(stock.unitCost),
    date: toPickerDate(stock.date),
  };
};

export default function AccountingProductInitialInventoryModal({ ref }: Props) {
  const canWrite = useAccountingWrite();
  const methods = useForm<FormValues>({
    defaultValues: EMPTY_VALUES,
  });
  const quantity = useWatch({ control: methods.control, name: "quantity" });
  const unitCost = useWatch({ control: methods.control, name: "unitCost" });

  const qty = toNumber(quantity ?? "");
  const cost = toNumber(unitCost ?? "");
  const total = qty != null && cost != null ? qty * cost : null;

  const {
    isOpen,
    close,
    payload: product,
  } = useModalController<InventoryPayload>({
    ref,
    onOpen: () => methods.reset(EMPTY_VALUES),
    onClose: () => methods.reset(EMPTY_VALUES),
  });

  const productId = product?.id ?? "";
  const openingStockKey = GetApi.accountingProductOpeningStock.key(productId);

  const { data, isLoading, isFetching } = useApiQuery<OpeningStockResponse>({
    url: GetApi.accountingProductOpeningStock.url(productId),
    queryKey: openingStockKey,
    queryOptions: { enabled: isOpen && !!productId },
  });

  const openingStock = unwrapOpeningStock(data);

  useEffect(() => {
    if (!isOpen || !productId || isLoading || isFetching) return;
    methods.reset(toFormValues(openingStock));
  }, [isOpen, productId, isLoading, isFetching, openingStock, methods]);

  const { mutate, isPending } = useApiMutation({
    url: SendApi.createAccountingProductOpeningStock(productId),
    method: "POST",
    successMessage: "موجودی اولیه با موفقیت ثبت شد",
    invalidateQueries: [GetApi.accountingProducts.key, openingStockKey],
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
  const showLoading = isOpen && !!productId && (isLoading || isFetching);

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

        {showLoading ? (
          <div className="py-48x flex items-center justify-center">
            <Spinner />
          </div>
        ) : (
          <>
            <div className="bg-surface-brandSubtle rounded-8r gap-4x p-12x flex flex-col">
              <span className="body-base text-font-neutral">
                نام کالا یا خدمت
              </span>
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
                <div className="gap-8x flex flex-col">
                  <RField
                    name="unitCost"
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
                  <RFieldRialTomanHint name="unitCost" />
                </div>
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
                  {total == null ? "مبلغ" : `${formatNumber(total, "en")} ریال`}
                </span>
              </div>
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
