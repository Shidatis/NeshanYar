"use client";

import { useAccountingWrite } from "@/modules/dashboard/subscription/useAccountingWrite";
import { useNotifyPlanLock } from "@/modules/dashboard/subscription/planLockNotice";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import { IconTrashBin } from "icons";
import CustomDatePicker from "st/components/Form/DatePicker/CustomDatePicker";
import { useEffect, useMemo, useState } from "react";
import {
  Controller,
  useFieldArray,
  useForm,
  useFormContext,
  useWatch,
} from "react-hook-form";
import Button from "st/components/Button";
import Combobox, {
  type ComboOption,
} from "st/components/Form/Combobox/Combobox";
import ComboboxData from "st/components/Form/ComboboxData";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import TextInput from "st/components/Form/TextInput";
import { ResponsiveModal } from "st/components/Modal";
import Spinner from "st/components/Spinner";
import { GetApi, SendApi } from "st/constants/api";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import { useToast } from "st/hooks/useToast";
import { formatNumber, normalizeDigits } from "st/utils/parser";
import { getTodayYmd } from "st/utils/utils";
import {
  invoiceItemName,
  invoiceItemUnit,
  readDecimal,
  type AccountingInvoice,
  type AccountingInvoiceDetail,
} from "../invoices.types";

type WasteItem = {
  id: string;
  name: string;
  unit: string;
  stock: number;
  unitPrice: number;
  quantity: number;
};

type FormValues = {
  search: ComboOption | null;
  date: string;
  description: string;
  items: WasteItem[];
};

type Props = {
  ref: ModalRefType;
};

const emptyValues = (): FormValues => ({
  search: null,
  date: getTodayYmd(),
  description: "",
  items: [],
});

const amount = (value: number) => formatNumber(value, "en");

const rial = (value: number) => `${amount(value)} ریال`;

const parseAmount = (value: unknown) =>
  Number(normalizeDigits(String(value ?? ""))) || 0;

const readPrice = (value: unknown) => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim()) {
    const price = Number(normalizeDigits(value));
    return Number.isFinite(price) ? price : 0;
  }
  return 0;
};

const readStock = (option: ComboOption) => {
  const quantity = Number(option.quantity);
  return Number.isFinite(quantity) ? quantity : 0;
};

const readUnitPrice = (value: unknown) =>
  value == null || value === "" ? 0 : readPrice(value);

const lineValue = (item?: Pick<WasteItem, "quantity" | "unitPrice">) =>
  Math.max(0, (item?.quantity || 0) * (item?.unitPrice || 0));

type DetailResponse =
  AccountingInvoiceDetail | { data: AccountingInvoiceDetail };

type WasteProductRow = {
  id: string;
  name?: string | null;
  unit?: string | null;
  quantity?: number | string | null;
  unitPrice?: number | string | null;
};

type ListedWasteProduct = {
  name: string;
  unit: string;
  quantity: number;
  unitPrice: number;
};

type WasteProductsResponse =
  | WasteProductRow[]
  | {
      items?: WasteProductRow[];
      data?: WasteProductRow[] | { items?: WasteProductRow[] };
    };

const unwrapDetail = (response?: DetailResponse | null) => {
  if (!response) return null;
  return "data" in response ? response.data : response;
};

const unwrapWasteProducts = (response?: WasteProductsResponse | null) => {
  if (!response) return [];
  if (Array.isArray(response)) return response;
  if (Array.isArray(response.items)) return response.items;
  if (Array.isArray(response.data)) return response.data;
  if (response.data && Array.isArray(response.data.items)) {
    return response.data.items;
  }
  return [];
};

const listedProduct = (row: WasteProductRow): ListedWasteProduct => ({
  name: row.name?.trim() || "",
  unit: row.unit?.trim() || "",
  quantity: readDecimal(row.quantity),
  unitPrice: readUnitPrice(row.unitPrice),
});

const toFormValues = (
  detail: AccountingInvoiceDetail,
  productsById: Map<string, ListedWasteProduct>,
): FormValues => ({
  search: null,
  date: (detail.date || detail.invoiceDate || "").slice(0, 10),
  description: detail.description ?? "",
  items: (detail.items ?? []).map((item) => {
    const quantity = readDecimal(item.quantity);
    const id = item.productId;
    const listed = productsById.get(id);
    return {
      id,
      name: listed?.name || invoiceItemName(item) || id,
      unit: listed?.unit || invoiceItemUnit(item),
      stock: (listed?.quantity ?? 0) + quantity,
      unitPrice: listed ? listed.unitPrice : readUnitPrice(item.unitPrice),
      quantity,
    };
  }),
});

const TABLE_MIN_WIDTH = 760;

const useIsNarrow = () => {
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  const [isNarrow, setIsNarrow] = useState(false);
  useEffect(() => {
    if (!node) return;
    const observer = new ResizeObserver(([entry]) =>
      setIsNarrow(entry.contentRect.width < TABLE_MIN_WIDTH),
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [node]);
  return { ref: setNode, isNarrow };
};

export default function AccountingWasteInvoiceModal({ ref }: Props) {
  const canWrite = useAccountingWrite();
  const notifyPlanLock = useNotifyPlanLock();
  const { showToast } = useToast();
  const methods = useForm<FormValues>({ defaultValues: emptyValues() });
  const { fields, append, remove } = useFieldArray({
    control: methods.control,
    name: "items",
    keyName: "key",
  });
  const items = useWatch({ control: methods.control, name: "items" }) ?? [];
  const { ref: narrowRef, isNarrow } = useIsNarrow();
  const {
    isOpen,
    setIsOpen,
    close,
    payload: invoice,
  } = useModalController<AccountingInvoice>({
    ref,
    onOpen: (row) => {
      methods.reset({
        ...emptyValues(),
        date: row?.id ? "" : getTodayYmd(),
      });
    },
  });
  const invoiceId = invoice?.id ?? "";
  const isEdit = !!invoiceId;
  const {
    data: detailResponse,
    isLoading: isDetailLoading,
    isError,
  } = useApiQuery<DetailResponse>({
    url: GetApi.accountingInvoice.url(invoiceId),
    queryKey: GetApi.accountingInvoice.key(invoiceId),
    queryOptions: { enabled: isOpen && isEdit },
  });
  const detail = unwrapDetail(detailResponse);
  const { data: productsResponse } = useApiQuery<WasteProductsResponse>({
    url: GetApi.accountingWasteInvoiceProducts.url,
    queryKey: [...GetApi.accountingWasteInvoiceProducts.key, "edit-lines"],
    queryOptions: { enabled: isOpen && isEdit },
    hasToast: false,
  });
  const productsById = useMemo(() => {
    const map = new Map<string, ListedWasteProduct>();
    for (const product of unwrapWasteProducts(productsResponse)) {
      map.set(String(product.id), listedProduct(product));
    }
    return map;
  }, [productsResponse]);

  useEffect(() => {
    if (!isOpen || !isEdit) return;
    if (!detail || (detail.id && detail.id !== invoiceId)) return;
    methods.reset(toFormValues(detail, productsById));
  }, [productsById, detail, invoiceId, isEdit, isOpen, methods]);
  const { mutate: saveWaste, isPending } = useApiMutation({
    url: isEdit
      ? SendApi.editAccountingInvoice(invoiceId)
      : SendApi.createAccountingWasteInvoice,
    method: isEdit ? "PUT" : "POST",
    successMessage: isEdit
      ? "فاکتور ضایعات با موفقیت ویرایش شد"
      : "فاکتور ضایعات با موفقیت ثبت شد",
    invalidateQueries: [
      GetApi.accountingInvoices.key,
      GetApi.accountingInvoicesSummary.key,
      GetApi.accountingInventory.key,
      GetApi.accountingWasteInvoiceProducts.key,
      ...(isEdit ? [GetApi.accountingInvoice.key(invoiceId)] : []),
    ],
    onSuccess: () => close(),
  });

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
    else setIsOpen(true);
  };

  const handleSelect = (value: ComboOption | null) => {
    if (!value) return;
    const id = String(value.id);
    const stock = readStock(value);
    const alreadyAdded = methods
      .getValues("items")
      .some((item) => item.id === id);
    methods.setValue("search", null);

    if (alreadyAdded) {
      showToast({
        type: "error",
        content: "این کالا قبلاً به لیست ضایعات اضافه شده است.",
        duration: 3000,
      });
      return;
    }
    if (stock <= 0) {
      showToast({
        type: "error",
        content: "این کالا موجودی قابل خروج ندارد.",
        duration: 3000,
      });
      return;
    }

    append({
      id,
      name: String(value.label ?? ""),
      unit: typeof value.unit === "string" ? value.unit : "",
      stock,
      unitPrice: readUnitPrice(value.unitPrice),
      quantity: 0,
    });
  };

  const handleSubmit = (values: FormValues) => {
    if (!canWrite) {
      notifyPlanLock?.("accounting");
      return;
    }
    if (isPending) return;
    const date = values.date.trim().slice(0, 10);
    if (!date) {
      showToast({
        type: "error",
        content: "تاریخ ثبت ضایعات را انتخاب کنید.",
        duration: 3000,
      });
      return;
    }

    const wasteItems = values.items.filter((item) => item.quantity > 0);
    if (!wasteItems.length) {
      showToast({
        type: "error",
        content: "مقدار ضایعات حداقل یک کالا را وارد کنید.",
        duration: 3000,
      });
      return;
    }
    if (wasteItems.some((item) => item.quantity > item.stock)) {
      showToast({
        type: "error",
        content: "مقدار ضایعات نمی‌تواند از موجودی قابل خروج بیشتر باشد.",
        duration: 3000,
      });
      return;
    }

    saveWaste({
      date,
      description: values.description.trim(),
      items: wasteItems.map((item) => ({
        productId: item.id,
        quantity: item.quantity,
      })),
    });
  };

  const total = items.reduce((sum, item) => sum + lineValue(item), 0);
  const title = isEdit ? "ویرایش فاکتور ضایعات" : "ثبت فاکتور ضایعات";
  const showForm = !isEdit || (!!detail && !isDetailLoading && !isError);

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalName={title}
      modalClassName="max-w-[960px]"
    >
      <RForm
        methods={methods}
        onSubmit={handleSubmit}
        className="gap-16x flex flex-col"
      >
        <ModalHeader
          title={title}
          description={
            isEdit
              ? "اطلاعات فاکتور ضایعات را ویرایش کنید"
              : "ثبت کالاهای آسیب‌دیده یا غیرقابل استفاده"
          }
          onOpenChange={handleOpenChange}
        />

        {isEdit && isDetailLoading ? (
          <div className="py-48x flex items-center justify-center">
            <Spinner />
          </div>
        ) : null}
        {isEdit && isError ? (
          <p role="alert">دریافت اطلاعات فاکتور امکان‌پذیر نبود.</p>
        ) : null}
        {showForm ? (
          <>
            <div className="gap-16x grid grid-cols-1 md:grid-cols-2">
              <ComboboxData
                url={GetApi.accountingWasteInvoiceProducts.url}
                queryKey={[
                  ...GetApi.accountingWasteInvoiceProducts.key,
                  "picker",
                ]}
                datakey="data"
                id="id"
                label="name"
                hasPagination
              >
                <RField
                  name="search"
                  label="انتخاب محصول"
                  Component={Combobox}
                  placeholder="جستجو یا انتخاب محصول"
                  canSearch
                  portal
                  size="sm"
                  onChange={handleSelect}
                />
              </ComboboxData>
              <RField
                name="date"
                label="تاریخ ثبت ضایعات"
                Component={CustomDatePicker}
                size="sm"
              />
            </div>

            <div ref={narrowRef} className="gap-12x flex min-w-0 flex-col">
              <p className="heading-6 text-font-default text-right">
                {`اقلام ضایعات (${amount(fields.length)} مورد)`}
              </p>
              {fields.length === 0 ? (
                <p className="body-base text-font-neutral text-right">
                  کالای آسیب‌دیده را از جستجو انتخاب کنید.
                </p>
              ) : isNarrow ? (
                <div className="gap-12x flex flex-col">
                  {fields.map((field, index) => (
                    <MobileCard
                      key={field.key}
                      index={index}
                      onRemove={() => remove(index)}
                    />
                  ))}
                </div>
              ) : (
                <div className="border-border-subtle bg-surface-defaultWhite rounded-12r overflow-hidden border">
                  <table dir="rtl" className="w-full">
                    <thead>
                      <tr className="bg-surface-brandSubtle border-border-subtle border-b">
                        {[
                          "کالا",
                          "موجودی قابل خروج",
                          "بهای واحد",
                          "مقدار ضایعات",
                          "ارزش ضایعات",
                        ].map((heading) => (
                          <th
                            key={heading}
                            className="heading-6 text-font-default p-12x text-right font-medium"
                          >
                            {heading}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {fields.map((field, index) => {
                        const row = items[index];
                        const value = lineValue(row);
                        return (
                          <tr
                            key={field.key}
                            className="border-border-subtle border-b last:border-b-0"
                          >
                            <td className="p-12x">
                              <div className="gap-8x flex items-center justify-between">
                                <div className="gap-2x flex flex-col items-start">
                                  <span className="body-base text-font-brand">
                                    {row?.name || "—"}
                                  </span>
                                  <span className="body-base text-font-neutral">
                                    {row?.unit || "—"}
                                  </span>
                                </div>
                                <Button
                                  color="ghost"
                                  iconLeft={<IconTrashBin />}
                                  onPress={() => remove(index)}
                                  aria-label="حذف ردیف"
                                />
                              </div>
                            </td>
                            <td className="body-base p-12x">
                              {amount(row?.stock ?? 0)}
                            </td>
                            <td className="body-base text-font-brand p-12x">
                              {row?.unitPrice ? rial(row.unitPrice) : "—"}
                            </td>
                            <td className="p-12x">
                              <QuantityInput
                                index={index}
                                stock={row?.stock ?? 0}
                              />
                            </td>
                            <td className="body-base text-font-brand p-12x">
                              {value > 0 ? rial(value) : "—"}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <RField
              name="description"
              label="توضیحات"
              Component={TextAreaInput}
              placeholder="توضیح ضایعات را وارد کنید"
            />

            <div
              dir="rtl"
              className="bg-surface-default gap-16x p-12x rounded-12r flex items-center justify-between"
            >
              <p className="body-base text-font-neutral">ارزش کل برآوردی:</p>
              <p className="body-Bmd text-font-brand">{rial(total)}</p>
            </div>

            <ModalFooter
              onOpenChange={handleOpenChange}
              submitButtonText={
                isEdit ? "ذخیره تغییرات" : "ثبت ضایعات و صدور سند"
              }
              cancelButtonText="لغو و بازگشت"
              isPending={isPending}
              actionsEnd
              planLocked={!canWrite} planFeature="accounting"
            />
          </>
        ) : null}
      </RForm>
    </ResponsiveModal>
  );
}

const QuantityInput = ({ index, stock }: { index: number; stock: number }) => {
  const { control } = useFormContext<FormValues>();
  const { showToast } = useToast();

  return (
    <Controller
      control={control}
      name={`items.${index}.quantity`}
      render={({ field }) => (
        <TextInput
          value={amount(Number(field.value) || 0)}
          onChange={(value) => {
            const next = parseAmount(value);
            if (next > stock) {
              showToast({
                type: "error",
                content: "مقدار ضایعات از موجودی قابل خروج بیشتر است.",
                duration: 3000,
              });
              field.onChange(stock);
              return;
            }
            field.onChange(next);
          }}
          size="sm"
          aria-label="مقدار ضایعات"
        />
      )}
    />
  );
};

const MobileCard = ({
  index,
  onRemove,
}: {
  index: number;
  onRemove: () => void;
}) => {
  const row = useWatch({ name: `items.${index}` }) as WasteItem | undefined;
  const value = lineValue(row);

  return (
    <div className="bg-surface-brandSubtle gap-12x rounded-12r p-12x flex flex-col">
      <div className="gap-8x flex items-start justify-between">
        <div className="gap-2x flex flex-col items-start">
          <span className="body-base text-font-brand">{row?.name || "—"}</span>
          <span className="body-base text-font-neutral">
            {row?.unit ? `واحد: ${row.unit}` : "—"}
          </span>
        </div>
        <Button
          color="ghost"
          iconLeft={<IconTrashBin />}
          onPress={onRemove}
          aria-label="حذف ردیف"
        />
      </div>
      <div className="gap-4x flex items-center justify-between">
        <span className="body-base text-font-neutral">موجودی قابل خروج</span>
        <span className="body-base text-font-default">
          {amount(row?.stock ?? 0)}
        </span>
      </div>
      <div className="gap-4x flex items-center justify-between">
        <span className="body-base text-font-neutral">بهای واحد</span>
        <span className="body-base text-font-brand">
          {row?.unitPrice ? rial(row.unitPrice) : "—"}
        </span>
      </div>
      <div className="gap-8x flex flex-col">
        <span className="body-base text-font-neutral">مقدار ضایعات</span>
        <QuantityInput index={index} stock={row?.stock ?? 0} />
      </div>
      <div className="gap-4x flex items-center justify-between">
        <span className="body-base text-font-neutral">ارزش ضایعات</span>
        <span className="body-base text-font-brand">
          {value > 0 ? rial(value) : "—"}
        </span>
      </div>
    </div>
  );
};
