"use client";

import { IconDangerTriangle, IconRefresh } from "icons";
import Button from "st/components/Button";
import { cn } from "st/utils/utils";

interface ITableErrorStateProps {
  message?: string;
  onRefetch?: () => void;
  className?: string;
  layout?: "card" | "inline";
}

const DEFAULT_TITLE = "خطا در دریافت اطلاعات";
const DEFAULT_DESCRIPTION =
  "متأسفانه در بارگذاری داده‌ها مشکلی پیش آمده است. اتصال اینترنت را بررسی کنید و دوباره تلاش کنید.";

const ErrorIcon = () => (
  <div className="rounded-12r border-border-error bg-surface-errorSubtle p-8x flex size-[50px] shrink-0 items-center justify-center border border-dashed">
    <IconDangerTriangle
      className="text-font-error"
      color=""
      width={28}
      height={28}
    />
  </div>
);

const RefetchButton = ({ onRefetch }: { onRefetch: () => void }) => (
  <Button
    color="error"
    variant="outlined"
    size="md"
    iconLeft={<IconRefresh width={16} height={16} color="" />}
    onPress={onRefetch}
    className="px-16x"
  >
    تلاش مجدد
  </Button>
);

const TableErrorState = ({
  message,
  onRefetch,
  className,
  layout = "card",
}: ITableErrorStateProps) => {
  const title = message?.trim() || DEFAULT_TITLE;

  if (layout === "inline") {
    return (
      <div
        className={cn(
          "gap-24x rounded-16r border-border-errorSubtle bg-surface-errorSubtle/60 p-24x animate-in fade-in flex w-full items-center border duration-300",
          className,
        )}
        role="alert"
      >
        <ErrorIcon />
        <div className="gap-4x flex min-w-0 flex-1 flex-col text-start">
          <h5 className="heading-b5 text-font-error">{title}</h5>
          <p className="body-Mbase text-font-neutral">{DEFAULT_DESCRIPTION}</p>
        </div>
        {onRefetch && <RefetchButton onRefetch={onRefetch} />}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "gap-24x rounded-16r border-border-errorSubtle bg-surface-errorSubtle/50 p-32x animate-in fade-in flex w-full flex-col items-center justify-center border duration-300",
        className,
      )}
      role="alert"
    >
      <ErrorIcon />

      <div className="gap-8x flex max-w-md flex-col items-center text-center">
        <h5 className="heading-b5 text-font-defaultBlack">{title}</h5>
        <p className="body-base text-font-neutral">{DEFAULT_DESCRIPTION}</p>
      </div>

      {onRefetch && <RefetchButton onRefetch={onRefetch} />}
    </div>
  );
};

export default TableErrorState;
