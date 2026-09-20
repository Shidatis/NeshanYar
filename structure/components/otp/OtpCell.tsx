import { useRef, useEffect } from "react";
import { useTextField } from "react-aria";
import { cn } from "st/utils/utils";
import { OtpCellProps } from "st/types/elementTypes";
import { tv } from "tailwind-variants";

const otpCellVariants = tv({
  base: "h-12 w-12 md:h-13 md:w-13 lg:h-12 lg:w-12 rounded border border-border-subtle text-center text-lg disabled:bg-zinc-100 disabled:cursor-not-allowed focus:bg-primary-100/50 focus:outline-none focus:ring-1 focus:ring-primary-400 focus:text-tPrimary regular-md:text-lg cursor-pointer",
  variants: {
    filled: {
      true: "bg-surface-secondarySubtle text-font-neutralLight",
      false: "bg-surface-subtle",
    },
  },
  defaultVariants: {
    filled: false,
  },
});

function OtpCell({
  value,
  disabled,
  inputRef,
  onChange,
  onKeyDown,
  onPaste,
  ariaLabel,
}: OtpCellProps) {
  const ref = useRef<HTMLInputElement | null>(null);

  // اتصال ref داخلی به ref خارجی
  useEffect(() => {
    inputRef(ref.current);
  }, [inputRef]);

  const { inputProps } = useTextField(
    {
      "aria-label": ariaLabel,
      inputMode: "numeric",
      autoComplete: "one-time-code",
      isDisabled: disabled,
      value,
      onChange: (v) => onChange(v),
    },
    ref,
  );

  return (
    <input
      {...inputProps}
      ref={ref}
      type="text"
      maxLength={1}
      onKeyDown={onKeyDown}
      onPaste={onPaste}
      className={cn(otpCellVariants({ filled: !!value }))}
    />
  );
}
export default OtpCell;
