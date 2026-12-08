"use client";

import { ReactNode } from "react";
import { cn } from "st/utils/utils";
import { tv } from "tailwind-variants";

export type DetailFieldContext<T> = {
  value: unknown;
  data: T;
};

export type DetailField<T> = {
  field: keyof T & string;
  label: string;
  cols?: 1 | 2;
  /** When false, always shows view content even while editing. Default true. */
  editable?: boolean;
  render?: (ctx: DetailFieldContext<T>) => ReactNode;
  renderField?: (
    ctx: DetailFieldContext<T> & { field: keyof T & string },
  ) => ReactNode;
};

export interface IDetailCardProps<T> {
  title: string;
  icon: React.ReactNode;
  data: T;
  fields: DetailField<T>[];
  isEditing?: boolean;
  variant?: "primary" | "default";
  /** Optional content on the other side of the header (actions, badge, …). */
  headerExtra?: ReactNode;
  viewFooter?: ReactNode;
  editFooter?: ReactNode;
  className?: string;
}

const headerVariants = tv({
  base: "gap-8x p-16x border-border-subtle rounded-t-12r flex flex-col border-b md:flex-row md:items-center md:justify-between",
  variants: {
    variant: {
      primary: "bg-primary-500 text-font-inverse",
      default: "text-font-default",
    },
  },
});

function getFieldValue<T>(data: T, field: keyof T & string): unknown {
  return data?.[field];
}

function renderViewValue<T>(
  item: DetailField<T>,
  data: T,
  value: unknown,
): ReactNode {
  if (item.render) {
    return item.render({ value, data });
  }
  if (value == null || value === "") return "—";
  return String(value);
}

function DetailFieldCell<T>({
  item,
  data,
  isEditing,
}: {
  item: DetailField<T>;
  data: T;
  isEditing: boolean;
}) {
  const value = getFieldValue(data, item.field);
  const canEdit =
    isEditing &&
    item.editable !== false &&
    typeof item.renderField === "function";

  return (
    <div
      className={cn(
        "gap-8x flex flex-col",
        (item.cols ?? 1) === 2 && "col-span-2",
      )}
    >
      {/* Label lives on the form control while editing (a11y + no duplicate). */}
      {!canEdit ? (
        <h6
          className={cn(
            "heading-6",
            isEditing ? "text-font-default" : "text-font-neutral",
          )}
        >
          {item.label}
        </h6>
      ) : null}
      {canEdit ? (
        item.renderField!({ value, data, field: item.field })
      ) : (
        <p className="body-base text-font-default">
          {renderViewValue(item, data, value)}
        </p>
      )}
    </div>
  );
}

function DetailCard<T>({
  title,
  icon,
  data,
  fields,
  isEditing = false,
  variant = "default",
  headerExtra,
  viewFooter,
  editFooter,
  className,
}: IDetailCardProps<T>) {
  const footer = isEditing ? editFooter : viewFooter;

  const gridCols = fields.length === 2 ? "grid-cols-2" : "grid-cols-3";

  return (
    <div
      className={cn(
        "bg-surface-defaultWhite rounded-12r border-border-subtle border",
        className,
      )}
    >
      <div className={headerVariants({ variant })}>
        <div className="gap-8x flex min-w-0 items-center">
          {icon}
          <h6 className="heading-b6">{title}</h6>
        </div>
        {headerExtra}
      </div>
      <div className={cn("gap-16x p-16x grid", gridCols)}>
        {fields.map((item) => (
          <DetailFieldCell
            key={item.field}
            item={item}
            data={data}
            isEditing={isEditing}
          />
        ))}
      </div>
      {footer ? (
        <div className="border-border-default p-16x border-t border-dashed">
          {footer}
        </div>
      ) : null}
    </div>
  );
}

export default DetailCard;
