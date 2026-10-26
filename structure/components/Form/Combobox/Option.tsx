import React, { useRef } from "react";
import { useOption } from "react-aria";
import { cn } from "st/utils/utils";

function Option({ item, state, onHover }) {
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
      onPointerMove={(event) => {
        optionProps.onPointerMove?.(event);
        if (!isDisabled && event.pointerType === "mouse") {
          onHover?.();
        }
      }}
      className={cn(
        "p-8x body-base border-border-subtle flex h-11 cursor-pointer items-center justify-start border-b transition-all ease-in-out last:border-b-0",
        "border-b-border-light hover:bg-primary-500 hover:rounded-8r hover:text-font-defaultWhite",
        isSelected &&
          "bg-surface-brandMuted text-font-brand rounded-8r border-b-0 hover:text-white",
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
