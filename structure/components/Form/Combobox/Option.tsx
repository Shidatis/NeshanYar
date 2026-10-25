
"use client";

import React, { useRef } from "react";
import { useOption } from "react-aria";
import { cn } from "st/utils/utils";

type OptionProps = {
  item: any;
  state: any;
  onHover?: () => void;
};

function Option({
  item,
  state,
  onHover,
}: OptionProps) {
  const ref = useRef<HTMLLIElement>(null);

  const {
    optionProps,
    isFocusVisible,
    isSelected,
    isDisabled,
  } = useOption(
    {
      key: item.key,
    },
    state,
    ref
  );

  return (
    <li
      {...optionProps}
      ref={ref}
      dir="rtl"
      onPointerMove={(event) => {
        optionProps.onPointerMove?.(event);

        // Touch scrolling must not trigger preview.
        if (
          !isDisabled &&
          event.pointerType !== "touch"
        ) {
          onHover?.();
        }
      }}
      className={cn(
        "p-8x body-base border-border-subtle",
        "flex h-11 cursor-pointer items-center",
        "justify-start border-b last:border-b-0",
        "border-b-border-light",
        "hover:bg-primary-500",
        "hover:rounded-8r",
        "hover:text-font-defaultWhite",
        isSelected &&
          "bg-surface-brandMuted text-font-brand rounded-8r border-b-transparent hover:text-white",
        isFocusVisible &&
          !isSelected &&
          "bg-primary-500 rounded-8r text-font-defaultWhite border-b-transparent",
        isDisabled &&
          "pointer-events-none opacity-50"
      )}
    >
      {item.rendered}
    </li>
  );
}

export default React.memo(Option);
