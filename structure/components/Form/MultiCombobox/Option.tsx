import React, { useRef } from "react";
import { useOption } from "react-aria";
import { cn, noOp } from "st/utils/utils";

function Option({ item, state, onSelect }) {
  const ref = useRef(null);

  const isSelected = state.selectionManager.isSelected(item.key);
  const isItemDisabled = state.disabledKeys.has(item.key);

  const { optionProps, isFocusVisible, isDisabled } = useOption(
    { key: item.key },
    state,
    ref,
  );

  const disabled = isDisabled || isItemDisabled;

  return (
    <li
      {...optionProps}
      ref={ref}
      dir="rtl"
      onClick={() => !disabled && onSelect(item.value)}
      onKeyDown={(e) =>
        e.key === "Enter" ? (!disabled && onSelect(item.value)) : noOp
      }
      className={cn(
        "p-8x body-base border-border-subtle flex h-11 cursor-pointer items-center justify-start gap-8x border-b last:border-b-0",
        "border-b-border-light hover:bg-primary-500 hover:rounded-8r hover:text-font-defaultWhite",
        isSelected &&
          "bg-surface-brandSubtle text-font-brand rounded-8r hover:text-white border-b-transparent",
        isFocusVisible &&
          !isSelected &&
          "bg-primary-500 rounded-8r text-font-defaultWhite border-b-transparent",
        disabled && "pointer-events-none opacity-50",
      )}
    >
      <span
        className={cn(
          "rounded-4r flex size-[16px] shrink-0 items-center justify-center border",
          isSelected
            ? "border-border-brand bg-primary-500"
            : "border-border-subtle bg-surface-defaultWhite",
        )}
      >
        {isSelected && (
          <span className="size-[6px] rounded-sm bg-white" />
        )}
      </span>
      {item.rendered}
    </li>
  );
}

export default React.memo(Option);
