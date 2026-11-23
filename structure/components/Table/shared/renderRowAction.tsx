import type { RowProps } from "react-aria-components";
import type { ComponentPropsWithRef } from "react";

const ROW_CONTROL_SELECTOR = [
  "a", "button", "input", "select", "textarea", "label", "summary",
  "[contenteditable]:not([contenteditable='false'])",
  "[role='button']", "[role='link']", "[role='checkbox']", "[role='radio']",
  "[role='switch']", "[role='combobox']", "[role='menuitem']",
  "[data-row-click-ignore]",
].join(", ");

const isRowControl = (target: EventTarget, row: HTMLElement) =>
  !(target instanceof Element) ||
  !row.contains(target) ||
  Boolean(target.closest(ROW_CONTROL_SELECTOR));

export const renderRowAction = (
  action: () => void,
): NonNullable<RowProps<unknown>["render"]> => function ActionRow(rowProps) {
  const props = rowProps as ComponentPropsWithRef<"tr">;
  return (
    <tr
      {...props}
      onClick={(event) => {
        props.onClick?.(event);
        if (
          event.defaultPrevented ||
          isRowControl(event.target, event.currentTarget)
        ) return;

        const selection = event.currentTarget.ownerDocument.getSelection();
        if (
          selection && !selection.isCollapsed &&
          selection.containsNode(event.currentTarget, true)
        ) return;

        action();
      }}
      onKeyDownCapture={(event) => {
        props.onKeyDownCapture?.(event);
        if (
          event.defaultPrevented ||
          event.repeat ||
          event.key !== "Enter" ||
          isRowControl(event.target, event.currentTarget)
        ) return;

        event.preventDefault();
        event.stopPropagation();
        action();
      }}
    />
  );
};

