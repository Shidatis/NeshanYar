import { tv } from "tailwind-variants";

export const tableStyle = tv({
  base: "w-full border-separate border-spacing-0 text-center",
});

export const tableHeaderStyle = tv({
  base: "py-8x [&_th]:py-8x [&_th:not(:last-child)]:border-l-0 [&_th:not(:first-child)]:border-r-0",
  variants: {
    variant: {
      primary:
        "bg-surface-default text-font-neutral [&_th]:border-border-brand [&_th:first-child]:rounded-r-8r [&_th:last-child]:rounded-l-8r",
      secondary:
        "bg-surface-subtle text-font-default [&_th]:border [&_th]:border-border-subtle [&_th:first-child]:rounded-tr-12r [&_th:last-child]:rounded-tl-12r",
    },
  },
  defaultVariants: {
    variant: "primary",
  },
});

export const tableHeaderDividerStyle = tv({
  base: "p-8x border-l text-center",
  variants: {
    variant: {
      primary: "border-border-strong",
      secondary: "border-border-subtle",
    },
  },
  defaultVariants: {
    variant: "primary",
  },
});

export const tableHeaderCellStyle = tv({
  base: "body-base  ",
  variants: {
    hasSort: {
      true: " justify-between items-center",
      false: "",
    },
  },
});

export const tableBodyStyle = tv({
  base: "before:content-[''] before:block",
  variants: {
    variant: {
      primary: "before:h-1",
      secondary: "before:h-0",
    },
  },
  defaultVariants: {
    variant: "primary",
  },
});

export const tableRowStyle = tv({
  base: "group duration-100 transition ease-in-out",
  variants: {
    variant: {
      primary: "hover:bg-surface-brandSubtle text-font-neutral",
      secondary: "hover:bg-surface-strong text-font-default",
    },
    isOdd: {
      true: "",
      false: "",
    },
    isExpanded: {
      true: "[&_td]:border-b-0",
      false: "",
    },
  },
});

export const tableBodyCellStyle = tv({
  base: [
    "overflow-hidden body-base py-8x",
    "border-border-subtle border-b last:border-l first:border-r",
  ],
  variants: {
    variant: {
      primary: [
        "[tr:first-child_&]:border-t",
        "[tr:first-child_&]:first:rounded-tr-8r [tr:first-child_&]:last:rounded-tl-8r",
        "[tr:last-child_&]:first:rounded-br-8r [tr:last-child_&]:last:rounded-bl-8r",
      ],
      secondary: [
        "[tr:last-child_&]:first:rounded-br-12r [tr:last-child_&]:last:rounded-bl-12r",
      ],
    },
  },
  defaultVariants: {
    variant: "primary",
  },
});

export const tableDetailCellStyle = tv({
  base: [
    "overflow-hidden body-base bg-surface-subtle",
    "border-border-subtle border-b first:border-r last:border-l",
    "[tr:last-child_&]:first:rounded-br-8r [tr:last-child_&]:last:rounded-bl-8r",
  ],
});

export const tableBodyDividerStyle = tv({
  base: "p-8x! border-l transition-[border-color]",
  variants: {
    variant: {
      primary: "border-border-strong group-hover:border-border-default",
      secondary: "border-border-strong",
    },
  },
  defaultVariants: {
    variant: "primary",
  },
});

export const tableBodyCellWrapper = tv({
  base: " text-center transition-colors ",
  variants: {
    variant: {
      primary: "text-font-neutral group-hover:text-font-default",
      secondary: "text-font-default",
    },
    hasFullSize: {
      true: "",
      false: "flex items-center justify-start",
    },
  },
});

export const getTruncateWrapperClassName = (hasTruncate?: boolean) => {
  if (!hasTruncate) return "";
  return "min-w-0 w-full overflow-hidden";
};

export const getTruncateInnerWrapperClassName = (hasTruncate?: boolean) => {
  if (!hasTruncate) return "";
  return "min-w-0 w-full overflow-hidden";
};
