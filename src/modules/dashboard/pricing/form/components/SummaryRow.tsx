
"use client";

type SummaryRowProps = {
    label: string;
    value: string | number | null | undefined;
  };
  
export const SummaryRow = ({
    label,
    value,
  }: SummaryRowProps) => {
    if (value === null || value === undefined || value === "") {
      return null;
    }
  
    return (
      <div className="flex items-center justify-between gap-8x">
        <span className="body-base text-font-neutral">
          {label}
        </span>
  
        <span className="body-base text-font-default text-left">
          {value}
        </span>
      </div>
    );
  };