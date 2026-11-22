import { useRef, useEffect } from "react";
import { useTextField } from "react-aria";
import { cn } from "st/utils/utils";
import { OtpCellProps } from "st/types/elementTypes";
import { tv } from "tailwind-variants";

const otpCellVariants = tv({
  base: [
    "size-12 shrink-0 rounded-8r border border-solid text-center body-base text-font-default",
    "bg-surface-defaultWhite border-border-brandSubtle",
    "outline-none cursor-pointer transition-colors",
    "disabled:cursor-not-allowed disabled:opacity-40",
    "focus:border-border-brand focus:bg-surface-brandSubtle",
  ].join(" "),
  variants: {
    filled: {
      true: "border-border-brand",
      false: "",
    },
  },
  defaultVariants: {
    filled: false,
  },
});

function OtpCell({
  index,
  length,
  value,
  disabled,
  inputRef,
  onChange,
  onKeyDown,
  onPaste,
  ariaLabel,
}: OtpCellProps) {
  const ref = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    inputRef(ref.current);
  }, [inputRef]);

  const { inputProps } = useTextField(
    {
      "aria-label": ariaLabel,
      inputMode: "numeric",
      autoComplete: index === 0 ? "one-time-code" : "off",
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
      maxLength={index === 0 ? length : 1}
      onKeyDown={onKeyDown}
      onPaste={onPaste}
      className={cn(otpCellVariants({ filled: !!value }))}
    />
  );
}

export default OtpCell;
