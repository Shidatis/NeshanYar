import { type CSSProperties } from "react";
import { cn } from "st/utils/utils";

const BAR_WIDTHS = ["72%", "48%", "64%", "40%", "56%", "36%"];

function Shimmer({
  className,
  style,
}: {
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <span
      className={cn("table-shimmer rounded-6r block", className)}
      style={style}
      aria-hidden
    />
  );
}

export function TableSkeleton({
  columns = 4,
  rows = 5,
  className,
}: {
  columns?: number;
  rows?: number;
  className?: string;
}) {
  const count = Math.max(columns, 1);

  return (
    <div
      className={cn("gap-16x px-16x py-16x flex w-full flex-col", className)}
      role="status"
      aria-label="در حال بارگذاری"
    >
      {Array.from({ length: rows }, (_, row) => (
        <div key={row} className="gap-16x flex items-center">
          {Array.from({ length: count }, (_, col) => (
            <Shimmer
              key={col}
              className="h-8 min-w-0 flex-1"
              style={{
                maxWidth: BAR_WIDTHS[(row + col) % BAR_WIDTHS.length],
                animationDelay: `${row * 90}ms`,
              }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export function TableCardSkeleton({
  rows = 3,
  className,
}: {
  rows?: number;
  className?: string;
}) {
  return (
    <div
      className={cn("gap-16x flex w-full flex-col", className)}
      role="status"
      aria-label="در حال بارگذاری"
    >
      {Array.from({ length: rows }, (_, row) => (
        <div
          key={row}
          className="gap-12x border-border-subtle rounded-12r p-16x flex flex-col border"
        >
          <Shimmer
            className="h-9 w-2/5"
            style={{ animationDelay: `${row * 90}ms` }}
          />
          <Shimmer
            className="h-7 w-3/5"
            style={{ animationDelay: `${row * 90 + 40}ms` }}
          />
          <Shimmer
            className="h-7 w-1/3"
            style={{ animationDelay: `${row * 90 + 80}ms` }}
          />
        </div>
      ))}
    </div>
  );
}
