"use client";

type SummaryRowProps = {
  label: string;
  value: string | number | null | undefined;
};

const isEmpty = (value: string | number | null | undefined) =>
  value === null || value === undefined || value === "";

export const formatSummaryValue = (
  value: string | number | null | undefined,
  unit?: string,
) => {
  if (isEmpty(value)) return null;
  return unit ? `${value} ${unit}` : value;
};

export const SummaryRow = ({ label, value }: SummaryRowProps) => {
  return (
    <div className="flex items-center justify-between gap-8x">
      <span className="body-base text-font-neutral">{label}</span>

      <span className="body-base text-font-default text-end">
        {isEmpty(value) ? "--" : value}
      </span>
    </div>
  );
};
