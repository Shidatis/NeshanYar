import { tv } from "tailwind-variants";

export const tableStyle = tv({
  base: "w-full table-fixed border-separate border-spacing-0 text-start",
});

export const tableHeaderStyle = tv({
  base: "[&_th]:py-0",
  variants: {
    variant: {
      primary:
        "bg-surface-brandSubtle text-font-default border-b border-border-subtle",
      secondary:
        "bg-surface-brandSubtle text-font-default border-b border-border-subtle",
    },
  },
  defaultVariants: {
    variant: "primary",
  },
});

export const tableHeaderDividerStyle = tv({
  base: "heading-6 px-8x py-16x text-start",
  variants: {
    variant: {
      primary: "",
      secondary: "",
    },
  },
  defaultVariants: {
    variant: "primary",
  },
});

export const tableHeaderCellStyle = tv({
  base: "heading-6 text-font-default",
  variants: {
    hasSort: {
      true: "justify-between items-center",
      false: "",
    },
  },
});

export const tableBodyStyle = tv({
  base: "",
  variants: {
    variant: {
      primary: "",
      secondary: "",
    },
  },
  defaultVariants: {
    variant: "primary",
  },
});

export const tableRowStyle = tv({
  base: "group duration-100 transition-colors ease-in-out outline-none data-[focus-visible]:bg-surface-brandSubtle",
  variants: {
    variant: {
      primary: "hover:bg-surface-brandSubtle text-font-brand",
      secondary: "hover:bg-surface-brandSubtle text-font-brand",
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
  base: ["overflow-hidden body-base", "border-border-subtle border-b"],
  variants: {
    variant: {
      primary: "",
      secondary: "",
    },
  },
  defaultVariants: {
    variant: "primary",
  },
});

export const tableDetailCellStyle = tv({
  base: [
    "overflow-hidden body-base bg-surface-subtle",
    "border-border-subtle border-b",
  ],
});

export const tableBodyDividerStyle = tv({
  base: "px-8x py-12x transition-colors",
  variants: {
    variant: {
      primary: "",
      secondary: "",
    },
  },
  defaultVariants: {
    variant: "primary",
  },
});

export const tableBodyCellWrapper = tv({
  base: "text-start transition-colors",
  variants: {
    variant: {
      primary: "text-font-brand",
      secondary: "text-font-brand",
    },
    hasFullSize: {
      true: "",
      false: "flex items-center justify-start",
    },
  },
  defaultVariants: {
    variant: "primary",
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
