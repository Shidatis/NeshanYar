"use client";

type SummaryRowProps = {
  label: string;
  value: string | number | null | undefined;
};

const isEmpty = (value: string | number | null | undefined) =>
  value === null ||
  value === undefined ||
  value === "" ||
  value === "--";

export const formatSummaryValue = (
  value: string | number | null | undefined,
  unit?: string,
) => {
  if (isEmpty(value)) return null;
  return unit ? `${value} ${unit}` : value;
};

export const SummaryRow = ({ label, value }: SummaryRowProps) => {
  if (isEmpty(value)) return null;

  return (
    <div className="gap-8x flex items-center justify-between">
      <span className="body-base text-font-neutral">{label}</span>

      <span className="body-base text-font-default text-end">{value}</span>
    </div>
  );
};
