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
        (item.cols ?? 1) === 2 && "sm:col-span-2",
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

/**
 * In a 2-col grid, stretch orphan half-width fields.
 * Full-width fields (`cols: 2`) split the list into segments; within each
 * segment, if the half-width count is odd, the last one spans full width.
 */
function withOddLastFullWidth<T extends { cols?: 1 | 2 }>(items: T[]): T[] {
  const result = items.map((item) => ({ ...item }));
  let segmentStart = 0;

  const flushSegment = (end: number) => {
    const halfIndexes: number[] = [];
    for (let i = segmentStart; i < end; i++) {
      if ((result[i]?.cols ?? 1) === 1) halfIndexes.push(i);
    }
    if (halfIndexes.length % 2 === 1) {
      const lastHalfIndex = halfIndexes[halfIndexes.length - 1]!;
      result[lastHalfIndex] = { ...result[lastHalfIndex], cols: 2 };
    }
  };

  for (let i = 0; i < result.length; i++) {
    if ((items[i]?.cols ?? 1) === 2) {
      flushSegment(i);
      segmentStart = i + 1;
    }
  }
  flushSegment(result.length);
  return result;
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
  const layoutFields = withOddLastFullWidth(fields);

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
      <div className="gap-16x p-16x grid grid-cols-1 sm:grid-cols-2">
        {layoutFields.map((item) => (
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
