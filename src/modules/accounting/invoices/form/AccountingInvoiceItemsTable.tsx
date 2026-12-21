"use client";

import { IconClose, IconTrashBin } from "icons";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import Button from "st/components/Button";
import Checkbox from "st/components/Form/Checkbox";
import TextInput from "st/components/Form/TextInput";
import { ListContainerContext } from "st/components/ListContainer/context/ListContainerContext";
import type { IListContextValue } from "st/components/ListContainer/types/ListContainer.types";
import {
  EditableTableResponsive,
  TableGridCell,
  TableGridRow,
  type EditRowFormProps,
  type ShellColumn,
} from "st/components/Table/EditableTable";
import EmptyStateDefault from "st/components/Table/EmptyStateDefault";
import { useToast } from "st/hooks/useToast";
import { RialTomanHint } from "@/modules/accounting/RialTomanHint";
import { formatNumber, normalizeDigits } from "st/utils/parser";

export type AccountingInvoiceItem = {
  key?: string;
  id: string;
  title: string;
  unit: string;
  quantity: number;
  unitPrice: number;
  rowDiscount: number;
  taxExempt: boolean;
  isService: boolean;
  currentStock: number | null;
};

export const lineBeforeDiscount = (
  item: Pick<AccountingInvoiceItem, "quantity" | "unitPrice">,
) => Math.max(0, (item.quantity || 0) * (item.unitPrice || 0));

export const appliedRowDiscount = (
  item: Pick<AccountingInvoiceItem, "quantity" | "unitPrice" | "rowDiscount">,
) =>
  Math.min(Math.max(0, item.rowDiscount || 0), lineBeforeDiscount(item));

export const lineFinalUnitPrice = (
  item: Pick<AccountingInvoiceItem, "quantity" | "unitPrice" | "rowDiscount">,
) => {
  const quantity = item.quantity || 0;
  if (quantity <= 0) return 0;
  return (lineBeforeDiscount(item) - appliedRowDiscount(item)) / quantity;
};

type ItemsForm = { items: AccountingInvoiceItem[] };

const rial = (value: number) => `${formatNumber(value, "en")} ریال`;
const amount = (value: number) => formatNumber(value, "en");

const noop = () => {};

const RemoveContext = createContext<(index: number) => void>(() => {});
const LimitStockContext = createContext(false);
const CalculatorContext = createContext(false);

const CalculatorIcon = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true">
    <rect
      x="4"
      y="3"
      width="16"
      height="18"
      rx="2"
      stroke="currentColor"
      strokeWidth="1.5"
    />
    <path
      d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

const CalculatorButton = () => (
  <Button
    color="ghost"
    iconLeft={<CalculatorIcon />}
    aria-label="ماشین حساب"
    onPress={() => {}}
  />
);

/** EditableTable reads rows from ListContainer; feed it the local form rows. */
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

const columns: ShellColumn<AccountingInvoiceItem>[] = [
  { id: "title", title: "کالا یا خدمت", minWidth: 120 },
  { id: "unit", title: "واحد", width: 80 },
  { id: "quantity", title: "تعداد / مقدار", width: 90 },
  { id: "unitPrice", title: "قیمت واحد ـ ریال", minWidth: 140 },
  { id: "rowDiscount", title: "تخفیف ردیف (ریال)", minWidth: 130 },
  { id: "taxExempt", title: "معاف از مالیات", width: 110 },
  { id: "beforeDiscount", title: "مبلغ قبل از تخفیف", width: 120 },
  { id: "finalUnitPrice", title: "قیمت نهایی هر واحد (ریال)", minWidth: 140 },
  { id: "actions", title: "عملیات", width: 112 },
].map((col) => ({
  ...col,
  hasFullSize: true,
  headerClassName: "text-start",
  headerInnerClassName: "border-none px-8x",
  cellInnerClassName: "border-none p-8x! items-start",
  className: "bg-surface-defaultWhite align-top",
}));

const parseAmount = (value: unknown) =>
  Number(normalizeDigits(String(value ?? ""))) || 0;

const useRowFields = (index: number) => {
  const { control } = useFormContext<ItemsForm>();
  const { showToast } = useToast();
  const row = useWatch({ control, name: `items.${index}` });
  const remove = useContext(RemoveContext);
  const limitStock = useContext(LimitStockContext);
  const showCalculator = useContext(CalculatorContext);
  const quantity = row?.quantity ?? 0;
  const unitPrice = row?.unitPrice ?? 0;
  const beforeDiscount = lineBeforeDiscount({ quantity, unitPrice });
  const finalUnitPrice = lineFinalUnitPrice({
    quantity,
    unitPrice,
    rowDiscount: row?.rowDiscount ?? 0,
  });
  const stockCap =
    limitStock && row?.isService === false && row.currentStock != null
      ? row.currentStock
      : null;

  const field = (id: string): ReactNode => {
    switch (id) {
      case "title":
        return (
          <p className="body-base text-font-brand text-right">{row?.title}</p>
        );
      case "unit":
        return (
          <p className="body-base text-font-brand text-right">{row?.unit}</p>
        );
      case "quantity":
        return (
          <Controller
            control={control}
            name={`items.${index}.quantity`}
            render={({ field: f }) => (
              <TextInput
                value={amount(Number(f.value) || 0)}
                onChange={(v) => {
                  const next = parseAmount(v);
                  if (stockCap != null && next > stockCap) {
                    showToast({
                      type: "error",
                      content: "مقدار از موجودی کالا بیشتر است.",
                      duration: 3000,
                    });
                    f.onChange(stockCap);
                    return;
                  }
                  f.onChange(next);
                }}
                size="sm"
              />
            )}
          />
        );
      case "unitPrice":
        return (
          <div className="gap-8x flex flex-col items-start">
            <Controller
              control={control}
              name={`items.${index}.unitPrice`}
              render={({ field: f }) => (
                <TextInput
                  value={amount(Number(f.value) || 0)}
                  onChange={(v) => f.onChange(parseAmount(v))}
                  size="sm"
                />
              )}
            />
            <RialTomanHint value={unitPrice} />
          </div>
        );
      case "rowDiscount":
        return (
          <div className="gap-8x flex flex-col items-start">
            <Controller
              control={control}
              name={`items.${index}.rowDiscount`}
              render={({ field: f }) => (
                <TextInput
                  value={amount(Number(f.value) || 0)}
                  onChange={(v) => f.onChange(parseAmount(v))}
                  size="sm"
                />
              )}
            />
            <RialTomanHint value={row?.rowDiscount ?? 0} />
          </div>
        );
      case "taxExempt":
        return (
          <Controller
            control={control}
            name={`items.${index}.taxExempt`}
            render={({ field: f }) => (
              <Checkbox value={!!f.value} onChange={f.onChange} size="md" />
            )}
          />
        );
      case "beforeDiscount":
        return (
          <p className="body-base text-font-brand text-right">
            {rial(beforeDiscount)}
          </p>
        );
      case "finalUnitPrice":
        return (
          <p className="body-base text-font-brand text-right">
            {rial(finalUnitPrice)}
          </p>
        );
      case "actions":
        return (
          <div className="gap-4x flex items-center">
            {showCalculator ? <CalculatorButton /> : null}
            <Button
              color="error"
              iconLeft={<IconTrashBin />}
              onPress={() => remove(index)}
              aria-label="حذف ردیف"
            />
          </div>
        );
      default:
        return null;
    }
  };

  return { field, beforeDiscount, finalUnitPrice, row, control };
};

const ItemRow = ({
  rowIndex,
  row,
}: EditRowFormProps<AccountingInvoiceItem>) => {
  const { field } = useRowFields(rowIndex);
  return (
    <TableGridRow
      id={row.key ?? row.id}
      className="bg-surface-defaultWhite"
    >
      {columns.map((col, i) => (
        <TableGridCell
          key={col.id}
          column={col}
          columnIndex={i}
          totalColumns={columns.length}
          tableBodyCellClassName="bg-surface-defaultWhite align-top"
        >
          <div className="flex items-start">{field(col.id)}</div>
        </TableGridCell>
      ))}
    </TableGridRow>
  );
};

const MobileLabel = ({ children }: { children: ReactNode }) => (
  <span className="body-base text-font-default">{children}</span>
);

const ItemCard = ({
  index,
}: {
  item: AccountingInvoiceItem;
  index: number;
}) => {
  const { field, beforeDiscount, finalUnitPrice, row, control } =
    useRowFields(index);
  const remove = useContext(RemoveContext);
  const showCalculator = useContext(CalculatorContext);

  return (
    <div className="border-border-subtle bg-surface-defaultWhite rounded-12r divide-border-subtle flex flex-col divide-y overflow-hidden border">
      <div className="p-12x gap-4x flex flex-col">
        <p className="heading-b6 text-font-default">{row?.title}</p>
        <p className="body-base text-font-neutral">{row?.unit}</p>
      </div>
      <div className="p-12x gap-12x flex flex-col">
        <div className="gap-8x flex flex-col">
          <MobileLabel>تعداد / مقدار</MobileLabel>
          {field("quantity")}
        </div>
        <div className="gap-8x flex flex-col">
          <MobileLabel>قیمت واحد ـ ریال</MobileLabel>
          {field("unitPrice")}
        </div>
        <div className="gap-8x flex flex-col">
          <MobileLabel>تخفیف ردیف (ریال)</MobileLabel>
          {field("rowDiscount")}
        </div>
      </div>
      <div className="p-12x gap-8x grid grid-cols-2">
        <div className="gap-4x flex flex-col items-start">
          <MobileLabel>مبلغ قبل از تخفیف</MobileLabel>
          <p className="body-md text-font-brand">{rial(beforeDiscount)}</p>
        </div>
        <div className="gap-4x flex flex-col items-start">
          <MobileLabel>قیمت نهایی هر واحد</MobileLabel>
          <p className="body-md text-font-brand">{rial(finalUnitPrice)}</p>
        </div>
      </div>
      <div className="p-12x flex items-start">
        <Controller
          control={control}
          name={`items.${index}.taxExempt`}
          render={({ field: f }) => (
            <Checkbox
              label="از مالیات معاف شود"
              value={!!f.value}
              onChange={f.onChange}
            />
          )}
        />
      </div>
      <div className="p-12x gap-8x flex">
        {showCalculator ? (
          <Button
            color="ghost"
            variant="outlined"
            className="w-full"
            iconLeft={<CalculatorIcon />}
            onPress={() => {}}
          >
            ماشین حساب
          </Button>
        ) : null}
        <Button
          color="error"
          variant="outlined"
          className="w-full"
          iconLeft={<IconClose />}
          onPress={() => remove(index)}
        >
          حذف ردیف
        </Button>
      </div>
    </div>
  );
};

const TABLE_MIN_WIDTH = 900;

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
    title="هنوز قلمی به فاکتور اضافه نشده است."
    description="از انتخاب کالا یا خدمت برای افزودن ردیف استفاده کنید."
    className="p-16x"
  />
);

type Props = {
  fields: AccountingInvoiceItem[];
  remove: (index: number) => void;
  limitStock?: boolean;
  showCalculator?: boolean;
};

const AccountingInvoiceItemsTable = ({
  fields,
  remove,
  limitStock = false,
  showCalculator = false,
}: Props) => {
  const { ref, isNarrow } = useIsNarrow();

  return (
    <RemoveContext.Provider value={remove}>
    <LimitStockContext.Provider value={limitStock}>
    <CalculatorContext.Provider value={showCalculator}>
      <div ref={ref} className="min-w-0">
        <LocalList items={fields}>
          <EditableTableResponsive<AccountingInvoiceItem>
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
                ? "border-border-subtle bg-surface-defaultWhite rounded-12r overflow-hidden border"
                : undefined
            }
          />
        </LocalList>
      </div>
    </CalculatorContext.Provider>
    </LimitStockContext.Provider>
    </RemoveContext.Provider>
  );
};

export default AccountingInvoiceItemsTable;
