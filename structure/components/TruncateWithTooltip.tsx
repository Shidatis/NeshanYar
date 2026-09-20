"use client";

import React, { useRef } from "react";
import { useButton } from "react-aria";

interface TruncateWithTooltipProps {
  value: string | number;
  className?: string;
  truncateAt?: "always" | "md";
}

const TruncateWithTooltip: React.FC<TruncateWithTooltipProps> = ({
  value: realValue,
  className = "",
  truncateAt = "always",
}) => {
  const value = String(realValue);
  const ref = useRef<HTMLSpanElement>(null);

  const { buttonProps } = useButton(
    {
      onPress: async () => {
        await navigator.clipboard.writeText(value);
        navigator.vibrate?.(30);
      },
      "aria-label": "Copy full text",
    },
    ref,
  );

  return (
    <span
      {...buttonProps}
      ref={ref}
      className={
        truncateAt === "md"
          ? `block min-w-0 cursor-pointer active:cursor-copy md:overflow-hidden md:text-ellipsis md:whitespace-nowrap lg:overflow-visible lg:whitespace-normal ${className}`
          : `block min-w-0 cursor-pointer overflow-hidden text-ellipsis whitespace-nowrap active:cursor-copy ${className}`
      }
      title={value}
    >
      {value}
    </span>
  );
};

export default TruncateWithTooltip;
