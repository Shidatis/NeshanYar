"use client";

import { useAccountingWrite } from "@/modules/dashboard/subscription/useAccountingWrite";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import { IconTrashBin } from "icons";
import { useEffect, useRef, useState } from "react";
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
import TextInput from "st/components/Form/TextInput";
import { ResponsiveModal } from "st/components/Modal";
import EmptyStateDefault from "st/components/Table/EmptyStateDefault";
import { GetApi } from "st/constants/api";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useToast } from "st/hooks/useToast";
import { formatNumber, normalizeDigits } from "st/utils/parser";
import { rowStockCap, usageFromLines } from "./invoiceStock";

export type AccountingConsumableItem = {
  key?: string;
  id: string;
  name: string;
  unit: string;
  currentStock: number;
  quantity: number;
};

type FormValues = {
  search: ComboOption | null;
  items: AccountingConsumableItem[];
};

type Props = {
  ref: ModalRefType;
  stockBaseByProductId: Map<string, number>;
  lineItemsUsage: Map<string, number>;
  warehouseByProductId: Map<string, number>;
  onAssign: (items: AccountingConsumableItem[]) => void;
};

const amount = (value: number) => formatNumber(value, "en");
const parseAmount = (value: unknown) =>
  Number(normalizeDigits(String(value ?? ""))) || 0;

const productTitle = (name: string, unit: string) =>
  unit ? `${name} (${unit})` : name;

const TABLE_MIN_WIDTH = 640;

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

const withCaps = (
  items: AccountingConsumableItem[],
  stockBase: Map<string, number>,
  warehouseByProductId: Map<string, number>,
  lineItemsUsage: Map<string, number>,
) => {
  const consumableUsage = usageFromLines([], items);
  const base = new Map(stockBase);
  for (const item of items) {
    if (!base.has(item.id)) {
      base.set(item.id, warehouseByProductId.get(item.id) ?? 0);
    }
  }
  return items.map((item) => {
    const total =
      (lineItemsUsage.get(item.id) ?? 0) + (consumableUsage.get(item.id) ?? 0);
    return {
      ...item,
      currentStock: rowStockCap(base, item.id, item.quantity || 0, total),
    };
  });
};

const QuantityInput = ({
  index,
  stock,
}: {
  index: number;
  stock: number;
}) => {
  const { control } = useFormContext<FormValues>();
  const { showToast } = useToast();

  return (
    <Controller
      control={control}
      name={`items.${index}.quantity`}
      render={({ field }) => (
        <TextInput
          value={amount(Number(field.value) || 0)}
          onChange={(v) => {
            const next = parseAmount(v);
            if (next > stock) {
              showToast({
                type: "error",
                content: "میزان مصرف از موجودی کالا بیشتر است.",
                duration: 3000,
              });
              field.onChange(stock);
              return;
            }
            field.onChange(next);
          }}
          size="sm"
        />
      )}
    />
  );
};

const DesktopRow = ({
  index,
  onRemove,
}: {
  index: number;
  onRemove: () => void;
}) => {
  const { control } = useFormContext<FormValues>();
  const row = useWatch({ control, name: `items.${index}` });

  return (
    <tr className="border-border-subtle border-b last:border-b-0">
      <td className="p-12x">
        <p className="body-base text-font-brand text-right">
          {productTitle(row?.name ?? "", row?.unit ?? "")}
        </p>
      </td>
      <td className="p-12x">
        <p className="body-base text-font-default text-right">
          {amount(row?.currentStock ?? 0)}
        </p>
      </td>
      <td className="p-12x">
        <QuantityInput index={index} stock={row?.currentStock ?? 0} />
      </td>
      <td className="p-12x">
        <Button
          color="error"
          iconLeft={<IconTrashBin />}
          onPress={onRemove}
          aria-label="حذف ردیف"
        />
      </td>
    </tr>
  );
};

const MobileCard = ({
  index,
  onRemove,
}: {
  index: number;
  onRemove: () => void;
}) => {
  const { control } = useFormContext<FormValues>();
  const row = useWatch({ control, name: `items.${index}` });

  return (
    <div className="bg-surface-brandSubtle rounded-12r gap-12x p-12x flex flex-col">
      <div className="gap-8x flex items-start justify-between">
        <div className="gap-4x flex min-w-0 flex-1 flex-col">
          <p className="body-base text-font-neutral">نام کالا</p>
          <p className="heading-6 text-font-default">
            {productTitle(row?.name ?? "", row?.unit ?? "")}
          </p>
        </div>
        <Button
          color="error"
          iconLeft={<IconTrashBin />}
          onPress={onRemove}
          aria-label="حذف ردیف"
        />
      </div>
      <div className="gap-4x flex flex-col">
        <p className="body-base text-font-neutral">موجودی قابل تخصیص</p>
        <p className="body-base text-font-default">
          {amount(row?.currentStock ?? 0)}
        </p>
      </div>
      <div className="gap-8x flex flex-col">
        <p className="body-base text-font-neutral">میزان مصرف</p>
        <QuantityInput index={index} stock={row?.currentStock ?? 0} />
      </div>
    </div>
  );
};

export default function AccountingConsumablesModal({
  ref,
  stockBaseByProductId,
  lineItemsUsage,
  warehouseByProductId,
  onAssign,
}: Props) {
  const canWrite = useAccountingWrite();
  const { showToast } = useToast();
  const methods = useForm<FormValues>({
    defaultValues: { search: null, items: [] },
  });
  const { fields, append, remove, replace } = useFieldArray({
    control: methods.control,
    name: "items",
    keyName: "key",
  });
  const watchedItems = useWatch({ control: methods.control, name: "items" }) ?? [];
  const { ref: narrowRef, isNarrow } = useIsNarrow();

  const resolveBase = (productId: string) =>
    stockBaseByProductId.get(productId) ??
    warehouseByProductId.get(productId) ??
    0;

  const { isOpen, setIsOpen, close } = useModalController<
    AccountingConsumableItem[]
  >({
    ref,
    onOpen: (items) => {
      const capped = withCaps(
        items ?? [],
        stockBaseByProductId,
        warehouseByProductId,
        lineItemsUsage,
      );
      methods.reset({ search: null, items: capped });
      replace(capped);
    },
  });

  useEffect(() => {
    if (!isOpen) return;
    const capped = withCaps(
      methods.getValues("items"),
      stockBaseByProductId,
      warehouseByProductId,
      lineItemsUsage,
    );
    capped.forEach((item, index) => {
      const current = methods.getValues(`items.${index}.currentStock`);
      if (current !== item.currentStock) {
        methods.setValue(`items.${index}.currentStock`, item.currentStock, {
          shouldDirty: false,
        });
      }
    });
  }, [
    isOpen,
    lineItemsUsage,
    methods,
    stockBaseByProductId,
    warehouseByProductId,
    watchedItems,
  ]);

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
    else setIsOpen(true);
  };

  const handleSelect = (value: ComboOption | null) => {
    if (!value) return;
    const id = String(value.id);
    const base = resolveBase(id);
    const usedByLines = lineItemsUsage.get(id) ?? 0;
    const usedByConsumables = methods
      .getValues("items")
      .filter((item) => item.id === id)
      .reduce((sum, item) => sum + (item.quantity || 0), 0);
    const remaining = base - usedByLines - usedByConsumables;

    if (base <= 0 || remaining <= 0) {
      showToast({
        type: "error",
        content:
          base <= 0
            ? "این کالا موجودی ندارد و قابل تخصیص نیست."
            : "موجودی این کالا برای تخصیص بیشتر کافی نیست.",
        duration: 3000,
      });
      methods.setValue("search", null);
      return;
    }

    append({
      id,
      name: String(value.label ?? ""),
      unit: typeof value.unit === "string" ? value.unit : "",
      currentStock: remaining,
      quantity: 1,
    });
    methods.setValue("search", null);
  };

  const handleSubmit = (values: FormValues) => {
    const consumableUsage = usageFromLines([], values.items);
    for (const [productId, usedConsumables] of consumableUsage) {
      const base = resolveBase(productId);
      const total = (lineItemsUsage.get(productId) ?? 0) + usedConsumables;
      if (usedConsumables <= 0 || total > base) {
        showToast({
          type: "error",
          content:
            "میزان مصرف باید بیشتر از صفر و حداکثر به اندازه موجودی قابل تخصیص باشد.",
          duration: 3000,
        });
        return;
      }
    }

    onAssign(
      withCaps(
        values.items,
        stockBaseByProductId,
        warehouseByProductId,
        lineItemsUsage,
      ),
    );
    close();
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalName="مواد مصرفی"
      modalClassName="max-w-[800px]"
    >
      <RForm
        methods={methods}
        onSubmit={handleSubmit}
        className="gap-24x flex flex-col"
      >
        <ModalHeader
          title="مواد مصرفی"
          description="مواد مصرفی مربوط به فاکتور را وارد کنید"
          onOpenChange={handleOpenChange}
        />

        <ComboboxData
          url={GetApi.accountingInventory.url}
          queryKey={[...GetApi.accountingInventory.key, "consumables", "active"]}
          datakey="data.items"
          id="id"
          label="name"
          hasPagination
          params={{ isActive: "true" }}
        >
          <RField
            name="search"
            Component={Combobox}
            placeholder="جستجو بر اساس متریال"
            canSearch
            portal
            size="sm"
            onChange={handleSelect}
          />
        </ComboboxData>

        <div ref={narrowRef} className="min-w-0">
          {fields.length === 0 ? (
            <EmptyStateDefault
              layout="inline"
              title="هنوز ماده مصرفی اضافه نشده است."
              description="از جستجو برای افزودن کالا استفاده کنید."
              className="p-16x"
            />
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
            <div className="border-border-subtle rounded-12r overflow-hidden border">
              <table className="w-full table-fixed">
                <thead>
                  <tr className="bg-surface-defaultWhite border-border-subtle border-b">
                    <th className="heading-6 text-font-default p-12x text-right font-medium">
                      نام کالا
                    </th>
                    <th className="heading-6 text-font-default p-12x w-[120px] text-right font-medium">
                      موجودی قابل تخصیص
                    </th>
                    <th className="heading-6 text-font-default p-12x w-[140px] text-right font-medium">
                      میزان مصرف
                    </th>
                    <th className="heading-6 text-font-default p-12x w-[72px] text-right font-medium">
                      عملیات
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {fields.map((field, index) => (
                    <DesktopRow
                      key={field.key}
                      index={index}
                      onRemove={() => remove(index)}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <ModalFooter
          actionsEnd
          onOpenChange={handleOpenChange}
          submitButtonText="تخصیص به فاکتور"
          cancelButtonText="لغو و بازگشت"
          planLocked={!canWrite} planFeature="accounting"
            />
      </RForm>
    </ResponsiveModal>
  );
}
