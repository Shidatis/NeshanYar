import React, { useRef } from "react";
import { ListBox, ListBoxItem, Popover, Key } from "react-aria-components";
import { useOverlayTriggerState } from "react-stately";
import { cn } from "st/utils/utils";
// import { IconIcMenuDots } from "icons";

export type ActionButtonType = {
  label: string;
  action: (rowData: any) => void;
  className?: string;
};

interface IActionButtonProps {
  items?: ActionButtonType[];
  onClick?: VoidFunction;
  className?: string;
  rowData?: any;
}

const ActionButton: React.FC<IActionButtonProps> = ({
  items = [],
  className,
  onClick,
  rowData,
}) => {
  const state = useOverlayTriggerState({});
  const triggerRef = useRef<HTMLDivElement>(null);

  const handleSelect = (key: Key) => {
    const item = items.find((i) => i.label === key);
    item?.action(rowData);
    state.close();
  };

  return (
    <>
      <div
        ref={triggerRef}
        onClick={() => (onClick ? onClick() : state.toggle())}
        className={cn(
          "rounded-8  flex h-fit w-fit cursor-pointer items-center justify-center select-none",
          "body-base text-font-default animate-in  bg-bgLight-cards transition-all duration-150 md:bg-transparent",
          state.isOpen ? "bg-surface-muted" : "hover:bg-surface-muted ",
          className,
        )}
      >
        {/* <IconIcMenuDots viewBox="0 0 40 40" width={40} height={40} /> */}
      </div>

      <Popover
        triggerRef={triggerRef}
        isOpen={state.isOpen}
        onOpenChange={state.setOpen}
        placement="bottom"
        offset={10}
        className={cn(
          "bg-bgLight w-50 shadow-sm outline-none",
          "entering:animate-in entering:fade-in entering:slide-in-from-top-2",
          "exiting:animate-out exiting:fade-out exiting:slide-out-to-top-2",
        )}
      >
        <ListBox
          selectionMode="single"
          onSelectionChange={(keys) => {
            const key = [...keys][0];
            handleSelect(key);
          }}
          className="rounded-4  max-h-56 overflow-y-auto border border-surface-defaultWhite"
        >
          {items.map((item, ix) => (
            <ListBoxItem
              key={item.label}
              id={item.label}
              dir="rtl"
              className={() =>
                cn(
                  "body-base flex h-11 cursor-pointer items-center justify-center border border-transparent transition-all ease-in-out",
                  `${item.className ? `${item.className}` : "hover:bg-surface-brandMuted hover:text-font-default text-font-neutral"}`,
                  ix !== 0 && "border-t border-surface-defaultWhite",
                )
              }
            >
              {item.label}
            </ListBoxItem>
          ))}
        </ListBox>
      </Popover>
    </>
  );
};

export default ActionButton;
