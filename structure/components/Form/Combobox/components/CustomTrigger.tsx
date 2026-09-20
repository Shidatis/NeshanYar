import React, { ReactNode, useRef } from "react";
import { Popover } from "react-aria-components";
import { useOverlayTriggerState } from "react-stately";

interface CustomTriggerProps {
  trigger: ReactNode;
  dropdown: ReactNode;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  popoverClassName?: string;
  placement?:
    | "top"
    | "bottom"
    | "left"
    | "right"
    | "bottom start"
    | "bottom end";
}

const CustomTrigger: React.FC<CustomTriggerProps> = ({
  trigger,
  dropdown,
  isOpen,
  onOpenChange,
  placement = "bottom",
  popoverClassName
}) => {
  const internalState = useOverlayTriggerState({});
  const triggerRef = useRef<HTMLDivElement>(null);

  const open = isOpen ?? internalState.isOpen;
  const setOpen = onOpenChange ?? internalState.setOpen;

  return (
    <>
      <div ref={triggerRef} onClick={() => setOpen(!open)}>
        {trigger}
      </div>

      <Popover
        triggerRef={triggerRef}
        isOpen={open}
        onOpenChange={setOpen}
        placement={placement}
        offset={10}
        className={popoverClassName}
      >
        {dropdown}
      </Popover>
    </>
  );
};

export default CustomTrigger;
