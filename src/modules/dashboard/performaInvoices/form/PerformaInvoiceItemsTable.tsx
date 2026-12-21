"use client";

import { FOLLOW_UP_RETURN_PARAM } from "@/components/modals/FollowUpModal/followUpReturn";
import { copyReturnTo } from "@/modules/dashboard/returnTo";
import PricingResultModal from "@/modules/dashboard/pricing/form/result/PricingResultModal";
import {
  canShowProductPricing,
  toPricingResultView,
  type PricingResultView,
} from "@/modules/dashboard/pricing/form/result/toPricingResultView";
import { IconAdd, IconClose, IconEye, IconPen } from "icons";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  Controller,
  useFieldArray,
  useFormContext,
  useWatch,
} from "react-hook-form";
import { useRouter, useSearchParams } from "next/navigation";
import { AllTab } from "st/constants/tabular";
import Button from "st/components/Button";
import Combobox, {
  type ComboOption,
} from "st/components/Form/Combobox/Combobox";
import StepperInput from "st/components/Form/StepperInput";
import { ListContainerContext } from "st/components/ListContainer/context/ListContainerContext";
import type { IListContextValue } from "st/components/ListContainer/types/ListContainer.types";
import {
  EditableTableResponsive,
  TableGridCell,
  TableGridRow,
  type EditRowFormProps,
  type ShellColumn,
} from "st/components/Table/EditableTable";
import ComboboxData from "st/components/Form/ComboboxData";
import { ConfirmationModal } from "st/components/Modal";
import EmptyStateDefault from "st/components/Table/EmptyStateDefault";
import { renderRowAction } from "st/components/Table/shared/renderRowAction";
import { GetApi } from "st/constants/api";
import { useModalRef } from "st/hooks/ModalRef";
import { formatNumber } from "st/utils/parser";
import { cn } from "st/utils/utils";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";

export type PerformaInvoiceItem = {
  key?: string;
  itemId?: string;
  productType?: ComboOption | null;
  product?: ComboOption | null;
  count: number;
  unitPrice?: number;
  priceCalculationId?: string;
  supplyId?: string;
  serviceId?: string;
  calculationInput?: unknown;
  calculationSnapshot?: unknown;
};

type ItemsForm = { items: PerformaInvoiceItem[] };

const PRODUCT_TYPE_PRODUCT: ComboOption = { id: "product", label: "محصول" };

const PRODUCT_TYPES: ComboOption[] = [
  { id: "supplies", label: "ملزومات" },
  { id: "services", label: "خدمات" },
];

const feeOf = (option: ComboOption | null | undefined) =>
  typeof option?.feeToman === "number" ? option.feeToman : 0;

const minQuantityOf = (option: ComboOption | null | undefined) =>
  typeof option?.minimumQuantity === "number" && option.minimumQuantity > 1
    ? option.minimumQuantity
    : 1;

const createItem = (): PerformaInvoiceItem => ({ count: 1 });

const toman = (value: number) => `${formatNumber(value)} تومان`;

const RemoveContext = createContext<(index: number) => void>(() => {});
const OpenPricingContext = createContext<(row: PerformaInvoiceItem) => void>(
  () => {},
);

const noop = () => {};

/** EditableTable reads rows from ListContainer; feed it the local form rows instead of a URL. */
const LocalList = ({
  items,
  children,
}: {
  items: unknown[];
  children: ReactNode;
}) => {
  const value = useMemo<IListContextValue>(
    () => ({
      data: { data: { items } },
      isLoading: false,
      isError: false,
      hasPagination: false,
      hasFilter: false,
      pageNumber: 1,
      pageSize: items.length || 1,
      filters: {},
      sortAscending: true,
      refetch: noop,
      setPageNumber: noop,
      setPageSize: noop,
      setFilters: noop,
      setSorting: noop,
      setUrl: noop,
      setQueryKey: noop,
      setSource: noop,
      resetUrl: noop,
      resetQueryKey: noop,
      resetSource: noop,
      resetFilters: noop,
    }),
    [items],
  );
  return (
    <ListContainerContext.Provider value={value}>
      {children}
    </ListContainerContext.Provider>
  );
};

const useRowFields = (index: number, includeEye = true) => {
  const { control, setValue, formState } = useFormContext<ItemsForm>();
  const row = useWatch({ control, name: `items.${index}` });
  const openPricing = useContext(OpenPricingContext);
  const router = useRouter();
  const searchParams = useSearchParams();
  const proformaId = searchParams.get("id") ?? "";
  const pricingParams = new URLSearchParams({
    source: "performa",
    id: proformaId,
    ItemId: row?.itemId ?? "",
    priceCalculationId: row?.priceCalculationId ?? "",
  });
  if (searchParams.get(FOLLOW_UP_RETURN_PARAM) === "1") {
    pricingParams.set(FOLLOW_UP_RETURN_PARAM, "1");
  }
  copyReturnTo(searchParams, pricingParams);
  const pricingEditHref =
    proformaId && row?.itemId && row?.priceCalculationId
      ? `${AllTab.pricing.link}?${pricingParams.toString()}`
      : "";
  const savedRow = row?.itemId
    ? formState.defaultValues?.items?.find((d) => d?.itemId === row.itemId)
    : undefined;
  const isCountChanged =
    Boolean(savedRow) && Number(savedRow?.count) !== Number(row?.count);
  const isTypeChanged =
    Boolean(savedRow) &&
    String(savedRow?.productType?.id ?? "") !==
      String(row?.productType?.id ?? "");
  const isProductChanged =
    Boolean(savedRow) &&
    String(savedRow?.product?.id ?? "") !== String(row?.product?.id ?? "");
  const dirtyClass = (changed: boolean) =>
    changed ? "bg-surface-brandSubtle" : undefined;
  const remove = useContext(RemoveContext);
  const { canOperate } = usePlanAccess();
  const canWriteCrm = canOperate("crm");
  const count = row?.count ?? 0;
  const unitPrice = row?.unitPrice ?? 0;
  const typeId = row?.productType?.id;
  const isPricedProduct =
    typeId === PRODUCT_TYPE_PRODUCT.id || Boolean(row?.priceCalculationId);
  const catalog =
    typeId === "supplies"
      ? GetApi.supplies
      : typeId === "services"
        ? GetApi.services
        : null;
  const minQuantity = minQuantityOf(row?.product);
  const productTypeItems = isPricedProduct
    ? [...PRODUCT_TYPES, PRODUCT_TYPE_PRODUCT]
    : PRODUCT_TYPES;
  const isProductRow = typeId === PRODUCT_TYPE_PRODUCT.id;
  const canViewPricing = canShowProductPricing({
    productTypeId: typeId === PRODUCT_TYPE_PRODUCT.id ? "product" : undefined,
    calculationInput: row?.calculationInput,
    calculationSnapshot: row?.calculationSnapshot,
    priceCalculationId: row?.priceCalculationId,
  });
  const pricingEye = isProductRow ? (
    <Button
      type="button"
      color="ghost"
      variant="outlined"
      size="sm"
      className="size-8"
      iconOnly
      aria-label="مشاهده جزئیات قیمت"
      isDisabled={!canViewPricing}
      onPress={() => row && openPricing(row)}
    >
      <IconEye width={16} height={16} />
    </Button>
  ) : null;

  const field = (id: string): ReactNode => {
    switch (id) {
      case "productType":
        return (
          <Controller
            control={control}
            name={`items.${index}.productType`}
            render={({ field: f }) => (
              <Combobox
                items={productTypeItems}
                value={f.value}
                onChange={(value) => {
                  f.onChange(value);
                  setValue(`items.${index}.product`, null);
                  setValue(`items.${index}.unitPrice`, undefined);
                  setValue(`items.${index}.count`, 1);
                }}
                placeholder="انتخاب کنید"
                aria-label="نوع محصول"
                hasClear={false}
                size="sm"
                isDisabled={isPricedProduct}
                groupClassName={dirtyClass(isTypeChanged)}
              />
            )}
          />
        );
      case "product":
        return (
          <Controller
            control={control}
            name={`items.${index}.product`}
            render={({ field: f }) => {
              const combobox = (
                <Combobox
                  items={isPricedProduct && f.value ? [f.value] : undefined}
                  value={f.value}
                  onChange={(value) => {
                    f.onChange(value);
                    setValue(`items.${index}.unitPrice`, feeOf(value));
                    const min = minQuantityOf(value);
                    if ((row?.count ?? 1) < min)
                      setValue(`items.${index}.count`, min);
                  }}
                  placeholder={
                    typeId ? "انتخاب کنید" : "ابتدا نوع محصول را انتخاب کنید"
                  }
                  aria-label="نام محصول"
                  hasClear={false}
                  size="sm"
                  isDisabled={!typeId || isPricedProduct}
                  canSearch={!isPricedProduct}
                  groupClassName={dirtyClass(isProductChanged)}
                />
              );

              if (!catalog || isPricedProduct) return combobox;

              return (
                <ComboboxData
                  url={catalog.url}
                  queryKey={catalog.key}
                  datakey="data.items"
                  id="id"
                  label="name"
                  hasPagination
                >
                  {combobox}
                </ComboboxData>
              );
            }}
          />
        );
      case "count":
        return (
          <Controller
            control={control}
            name={`items.${index}.count`}
            render={({ field: f }) => (
              <StepperInput
                value={f.value}
                onChange={(v) => f.onChange(v ?? minQuantity)}
                min={minQuantity}
                // className="w-[112px]"
                label=""
                placeholder="تعداد"
                size="sm"
                groupClassName={dirtyClass(isCountChanged)}
              />
            )}
          />
        );
      case "unitPrice":
        return (
          <span
            className="body-base text-font-brand whitespace-nowrap"
          >
            {toman(unitPrice)}
          </span>
        );
      case "total":
        return (
          <span
            className="body-base text-font-brand whitespace-nowrap"
            dir="ltr"
          >
            {formatNumber(count * unitPrice)}
          </span>
        );
      case "actions":
        return (
          <div className="gap-8x flex items-center">
            {typeId === PRODUCT_TYPE_PRODUCT.id && (
              <Button
                type="button"
                color="ghost"
                variant="outlined"
                size="sm"
                className="size-8"
                iconOnly
                aria-label="ویرایش"
                planLocked={!canWriteCrm} planFeature="crm" isDisabled={canWriteCrm && (!pricingEditHref)}
                onPress={() => router.push(pricingEditHref)}
              >
                <IconPen color="" />
              </Button>
            )}
            <Button
              color="error"
              variant="outlined"
              size="sm"
              className="border-border-errorSubtle size-8"
              iconOnly
              aria-label="حذف ردیف"
              onPress={() => remove(index)}
              planLocked={!canWriteCrm} planFeature="crm"
            >
              <IconClose />
            </Button>
            {includeEye ? pricingEye : null}
          </div>
        );
      default:
        return null;
    }
  };

  const rowAction = isProductRow && row
    ? canViewPricing
      ? () => openPricing(row)
      : pricingEditHref
        ? () => router.push(pricingEditHref)
        : undefined
    : undefined;

  return { field, count, unitPrice, pricingEye, rowAction };
};

const columns: ShellColumn<PerformaInvoiceItem>[] = [
  { id: "productType", title: "نوع محصول", headerClassName: "w-[18%]" },
  { id: "product", title: "نام محصول", headerClassName: "w-[20%]" },
  { id: "count", title: "تعداد", headerClassName: "w-[12%]", minWidth: 112 },
  {
    id: "unitPrice",
    title: "مبلغ واحد",
    headerClassName: "w-[18%] min-w-[140px]",
    className: "min-w-[140px]",
    minWidth: 140,
  },
  {
    id: "total",
    title: "مجموع مبلغ",
    headerClassName: "w-[18%] min-w-[140px]",
    className: "min-w-[140px]",
    minWidth: 140,
  },
  { id: "actions", title: "", headerClassName: "w-[148px]", minWidth: 148 },
].map((col) => ({
  ...col,
  headerClassName: cn("text-start", col.headerClassName),
  headerInnerClassName: "border-none px-12x",
  cellInnerClassName: "border-none p-12x!",
}));

const ItemRow = ({ rowIndex, row }: EditRowFormProps<PerformaInvoiceItem>) => {
  const { field, rowAction } = useRowFields(rowIndex);
  return (
    <TableGridRow
      id={row.key}
      className={rowAction ? "cursor-pointer" : undefined}
      render={rowAction ? renderRowAction(rowAction) : undefined}
    >
      {columns.map((col, i) => (
        <TableGridCell
          key={col.id}
          column={col}
          ignoreRowClick={col.id !== "total" && col.id !== "actions"}
          columnIndex={i}
          totalColumns={columns.length}
        >
          {field(col.id)}
        </TableGridCell>
      ))}
    </TableGridRow>
  );
};

const MobileLabel = ({ children }: { children: ReactNode }) => (
  <span className="body-base text-font-default">{children}</span>
);

const ItemCard = ({ index }: { item: PerformaInvoiceItem; index: number }) => {
  const { field, pricingEye } = useRowFields(index, false);
  return (
    <div className="border-border-subtle rounded-8r divide-border-subtle flex flex-col divide-y overflow-hidden border">
      <div className="bg-surface-default p-12x gap-8x flex flex-col">
        <MobileLabel>نوع محصول</MobileLabel>
        <div className="gap-8x flex items-center">
          <div className="min-w-0 flex-1">{field("productType")}</div>
          {field("actions")}
        </div>
      </div>
      <div className="bg-surface-defaultWhite p-12x gap-12x flex flex-col">
        <div className="gap-8x flex flex-col">
          <MobileLabel>نام محصول</MobileLabel>
          {field("product")}
        </div>
        <div className="gap-8x flex items-start justify-between">
          <div className="gap-8x flex w-1/2 flex-col">
            <MobileLabel>تعداد</MobileLabel>
            {field("count")}
          </div>
          <div className="gap-8x flex shrink-0 flex-col whitespace-nowrap">
            <MobileLabel>مبلغ واحد</MobileLabel>
            {field("unitPrice")}
          </div>
        </div>
      </div>
      <div className="bg-surface-defaultWhite p-12x gap-8x flex flex-col">
        <MobileLabel>مبلغ کل</MobileLabel>
        {field("total")}
      </div>
      {pricingEye ? (
        <div className="bg-surface-defaultWhite p-12x flex justify-end">
          {pricingEye}
        </div>
      ) : null}
    </div>
  );
};

/** below this available width (px) the table is cramped, so rows render as cards */
const TABLE_MIN_WIDTH = 900;

/** measures the actual container width (the form may sit inside a modal) */
const useIsNarrow = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [isNarrow, setIsNarrow] = useState<boolean | undefined>(undefined);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) =>
      setIsNarrow(entry.contentRect.width < TABLE_MIN_WIDTH),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return { ref, isNarrow };
};

const EmptyItems = () => (
  <EmptyStateDefault
    layout="inline"
    title="هنوز قلمی به پیش‌فاکتور اضافه نشده است."
    description="با «افزودن ملزومات - خدمات» یا «قیمت‌گذاری محصول» اقلام را اضافه کنید."
    className="p-16x"
  />
);

/** reserved for the existing "قیمت‌گذاری محصول" button — passed through untouched */
const PerformaInvoiceItemsTable = ({
  pricingButton,
}: {
  pricingButton?: ReactNode;
}) => {
  const { canOperate } = usePlanAccess();
  const canWriteCrm = canOperate("crm");
  const { control, getValues } = useFormContext<ItemsForm>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
    keyName: "key",
  });
  const { ref, isNarrow } = useIsNarrow();
  const deleteRef = useModalRef();
  const [pricingView, setPricingView] = useState<PricingResultView | null>(
    null,
  );
  const [pricingOpen, setPricingOpen] = useState(false);
  const openPricing = (row: PerformaInvoiceItem) => {
    const view = toPricingResultView(row);
    if (!view) return;
    setPricingView(view);
    setPricingOpen(true);
  };

  const requestRemove = (index: number) => {
    const item = getValues(`items.${index}`);
    if (item?.productType?.id === PRODUCT_TYPE_PRODUCT.id) {
      deleteRef.current.open(index);
      return;
    }
    remove(index);
  };

  const handleConfirmDelete = () => {
    const index = deleteRef.current.payload;
    if (index == null) return;
    remove(index);
    deleteRef.current.close();
  };

  return (
    <OpenPricingContext.Provider value={openPricing}>
      <RemoveContext.Provider value={requestRemove}>
        <div ref={ref} className="min-w-0">
          <LocalList items={fields}>
            <EditableTableResponsive<PerformaInvoiceItem>
              isMobile={isNarrow}
              columns={columns}
              rowKey="key"
              mode="inline-all"
              totalItemsKey=""
              EditRowForm={ItemRow}
              MobileCard={ItemCard}
              onConfirmEdit={async () => {}}
              renderEmptyState={() => <EmptyItems />}
              className={
                isNarrow === false
                  ? "border-border-subtle rounded-8r overflow-hidden border"
                  : undefined
              }
            />
          </LocalList>
        </div>
        <div className="gap-8x flex flex-col justify-between sm:flex-row">
          <Button
            color="ghost"
            variant="outlined"
            iconLeft={<IconAdd />}
            className="w-full sm:w-auto"
            onPress={() => append(createItem())}
            planLocked={!canWriteCrm} planFeature="crm"
          >
            افزودن ملزومات - خدمات
          </Button>
          {pricingButton}
        </div>
      </RemoveContext.Provider>
      <PricingResultModal
        isOpen={pricingOpen}
        onClose={() => setPricingOpen(false)}
        result={pricingView}
      />
      <ConfirmationModal
        ref={deleteRef}
        title="حذف ردیف محصول"
        description="در صورت تایید، این ردیف محصول از پیش‌فاکتور حذف می‌شود."
        confirmButtonText="تایید حذف"
        handleSubmit={handleConfirmDelete}
      />
    </OpenPricingContext.Provider>
  );
};

export default PerformaInvoiceItemsTable;
