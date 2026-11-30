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
import {
  Controller,
  useFieldArray,
  useFormContext,
  useWatch,
} from "react-hook-form";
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
import { formatNumber } from "st/utils/parser";

export type AccountingInvoiceItem = {
  key?: string;
  id: string;
  title: string;
  unit: string;
  quantity: number;
  unitPrice: number;
  rowDiscount: number;
  taxExempt: boolean;
};

type ItemsForm = { items: AccountingInvoiceItem[] };

const rial = (value: number) => `${formatNumber(value, "en")} ریال`;
const amount = (value: number) => formatNumber(value, "en");

const noop = () => {};

const RemoveContext = createContext<(index: number) => void>(() => {});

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
  { id: "actions", title: "عملیات", width: 72 },
].map((col) => ({
  ...col,
  hasFullSize: true,
  headerClassName: "text-start",
  headerInnerClassName: "border-none px-8x",
  cellInnerClassName: "border-none p-8x! items-start",
  className: "bg-surface-defaultWhite align-top",
}));

const useRowFields = (index: number) => {
  const { control } = useFormContext<ItemsForm>();
  const row = useWatch({ control, name: `items.${index}` });
  const remove = useContext(RemoveContext);
  const quantity = row?.quantity ?? 0;
  const unitPrice = row?.unitPrice ?? 0;
  const beforeDiscount = quantity * unitPrice;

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
          <p className="body-base text-font-brand text-right">{quantity}</p>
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
                  onChange={(v) =>
                    f.onChange(Number(String(v ?? "").replace(/,/g, "")) || 0)
                  }
                  size="sm"
                />
              )}
            />
            <p className="body-xs text-font-brand text-right">
              3 میلیون و 150 هزار تومان
            </p>
          </div>
        );
      case "rowDiscount":
        return (
          <Controller
            control={control}
            name={`items.${index}.rowDiscount`}
            render={({ field: f }) => (
              <TextInput
                value={amount(Number(f.value) || 0)}
                onChange={(v) =>
                  f.onChange(Number(String(v ?? "").replace(/,/g, "")) || 0)
                }
                size="sm"
              />
            )}
          />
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
        return <p className="body-base text-font-brand text-right">-</p>;
      case "actions":
        return (
          <Button
            color="error"
            iconLeft={<IconTrashBin />}
            onPress={() => remove(index)}
            aria-label="حذف ردیف"
          />
        );
      default:
        return null;
    }
  };

  return { field, beforeDiscount, row, control };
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
  const { field, beforeDiscount, row, control } = useRowFields(index);
  const remove = useContext(RemoveContext);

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
          <p className="body-md text-font-brand">-</p>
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
      <div className="p-12x">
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

const AccountingInvoiceItemsTable = () => {
  const { control } = useFormContext<ItemsForm>();
  const { fields, remove } = useFieldArray({
    control,
    name: "items",
    keyName: "key",
  });
  const { ref, isNarrow } = useIsNarrow();

  return (
    <RemoveContext.Provider value={remove}>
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
    </RemoveContext.Provider>
  );
};

export default AccountingInvoiceItemsTable;
