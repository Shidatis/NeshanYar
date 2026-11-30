"use client";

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

export type AccountingConsumableItem = {
  key?: string;
  id: string;
  name: string;
  unit: string;
  currentStock: number;
  unitCost: number;
  quantity: number;
};

type FormValues = {
  search: ComboOption | null;
  items: AccountingConsumableItem[];
};

type Props = {
  ref: ModalRefType;
  onAssign: (items: AccountingConsumableItem[]) => void;
};

const rial = (value: number) => `${formatNumber(value, "en")} ریال`;
const amount = (value: number) => formatNumber(value, "en");
const parseAmount = (value: unknown) =>
  Number(normalizeDigits(String(value ?? ""))) || 0;

const readNumeric = (value: unknown) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
};

const readStock = (option: ComboOption) => {
  const openingStock = option.openingStock as
    | { quantity?: number | string }
    | null
    | undefined;
  return readNumeric(openingStock?.quantity);
};

const productTitle = (name: string, unit: string) =>
  unit ? `${name} (${unit})` : name;

const toConsumableItem = (option: ComboOption): AccountingConsumableItem => {
  const openingStock = option.openingStock as
    | { quantity?: number | string; unitCost?: number | string }
    | null
    | undefined;
  return {
    id: String(option.id),
    name: String(option.label ?? ""),
    unit: typeof option.unit === "string" ? option.unit : "",
    currentStock: readNumeric(openingStock?.quantity),
    unitCost: readNumeric(openingStock?.unitCost),
    quantity: 1,
  };
};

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
  const cost = (row?.quantity ?? 0) * (row?.unitCost ?? 0);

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
        <p className="body-base text-font-default text-right">{rial(cost)}</p>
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
  const cost = (row?.quantity ?? 0) * (row?.unitCost ?? 0);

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
        <p className="body-base text-font-neutral">موجودی فعلی</p>
        <p className="body-base text-font-default">
          {amount(row?.currentStock ?? 0)}
        </p>
      </div>
      <div className="gap-8x flex flex-col">
        <p className="body-base text-font-neutral">میزان مصرف</p>
        <QuantityInput index={index} stock={row?.currentStock ?? 0} />
      </div>
      <div className="gap-4x flex flex-col">
        <p className="body-base text-font-neutral">هزینه مصرف</p>
        <p className="body-base text-font-default">{rial(cost)}</p>
      </div>
    </div>
  );
};

export default function AccountingConsumablesModal({ ref, onAssign }: Props) {
  const { showToast } = useToast();
  const methods = useForm<FormValues>({
    defaultValues: { search: null, items: [] },
  });
  const { fields, append, remove, replace } = useFieldArray({
    control: methods.control,
    name: "items",
    keyName: "key",
  });
  const { ref: narrowRef, isNarrow } = useIsNarrow();

  const { isOpen, setIsOpen, close } = useModalController<
    AccountingConsumableItem[]
  >({
    ref,
    onOpen: (items) => {
      methods.reset({ search: null, items: items ?? [] });
      replace(items ?? []);
    },
  });

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
    else setIsOpen(true);
  };

  const handleSelect = (value: ComboOption | null) => {
    if (!value) return;
    const stock = readStock(value);
    const id = String(value.id);
    const used = methods
      .getValues("items")
      .filter((item) => item.id === id)
      .reduce((sum, item) => sum + (item.quantity || 0), 0);

    if (stock <= 0 || used >= stock) {
      showToast({
        type: "error",
        content:
          stock <= 0
            ? "این کالا موجودی ندارد و قابل تخصیص نیست."
            : "موجودی این کالا برای تخصیص بیشتر کافی نیست.",
        duration: 3000,
      });
      methods.setValue("search", null);
      return;
    }

    append(toConsumableItem(value));
    methods.setValue("search", null);
  };

  const handleSubmit = (values: FormValues) => {
    const usedByProduct = new Map<string, { stock: number; quantity: number }>();
    for (const item of values.items) {
      const current = usedByProduct.get(item.id) ?? {
        stock: item.currentStock,
        quantity: 0,
      };
      current.quantity += item.quantity || 0;
      usedByProduct.set(item.id, current);
    }

    const invalid = [...usedByProduct.values()].some(
      (item) =>
        item.stock <= 0 || item.quantity <= 0 || item.quantity > item.stock,
    );
    if (invalid) {
      showToast({
        type: "error",
        content: "میزان مصرف باید بیشتر از صفر و حداکثر به اندازه موجودی باشد.",
        duration: 3000,
      });
      return;
    }

    onAssign(values.items);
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
          url={GetApi.accountingProducts.url}
          queryKey={[...GetApi.accountingProducts.key, "consumables-goods"]}
          datakey="data.items"
          id="id"
          label="name"
          hasPagination
          params={{ isService: "false", isActive: "true" }}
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
                      موجودی فعلی
                    </th>
                    <th className="heading-6 text-font-default p-12x w-[140px] text-right font-medium">
                      میزان مصرف
                    </th>
                    <th className="heading-6 text-font-default p-12x w-[160px] text-right font-medium">
                      هزینه مصرف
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
          onOpenChange={handleOpenChange}
          submitButtonText="تخصیص به فاکتور"
          cancelButtonText="لغو و بازگشت"
        />
      </RForm>
    </ResponsiveModal>
  );
}
