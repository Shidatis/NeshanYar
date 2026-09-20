import React, { useRef } from "react";
import { useOption } from "react-aria";
import { cn } from "st/utils/utils";

function Option({ item, state }) {
  const ref = useRef(null);

  const { optionProps, isFocused, isSelected, isDisabled } = useOption(
    {
      key: item.key,
    },
    state,
    ref,
  );

  return (
    <li
      {...optionProps}
      ref={ref}
      dir="rtl"
      className={cn(
        "p-8x body-base border-border-subtle flex h-11 cursor-pointer items-center justify-start border-b transition-all ease-in-out last:border-b-0",
        "border-b-border-light hover:bg-primary-500 hover:rounded-8r hover:text-font-defaultWhite",
        isSelected &&
          "bg-surface-brandSubtle text-font-brand rounded-8r hover:text-white border-b-0",
        isFocused &&
          !isSelected &&
          "bg-primary-500 rounded-8r text-font-defaultWhite border-b-0",
        isDisabled && "pointer-events-none opacity-50",
      )}
    >
      {item.rendered}
    </li>
  );
}

export default React.memo(Option);
