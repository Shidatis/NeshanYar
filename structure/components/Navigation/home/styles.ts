import { tv, type VariantProps } from "tailwind-variants";

export const homeNavItem = tv({
  base: "py-8x px-16x flex w-full cursor-pointer items-center gap-8x border border-transparent text-start outline-none transition-colors duration-300 ease-in-out",
  variants: {
    variant: {
      fill: "text-font-default hover:bg-surface-brandSubtle data-[selected=true]:bg-surface-brandMuted data-[selected=true]:text-font-brand data-[selected=true]:font-medium",
      outline:
        "text-font-default hover:border-border-brand hover:bg-surface-brandSubtle data-[selected=true]:border-border-brand data-[selected=true]:text-font-brand data-[selected=true]:bg-surface-brandMuted",
    },
    size: {
      small: "body-base",
      large: "body-md",
    },
    radius: {
      default: "rounded-8r",
      rounded: "rounded-32r",
    },
    iconPosition: {
      start: "flex-row",
      end: "flex-row-reverse justify-between",
    },
    disabled: {
      true: "pointer-events-none cursor-not-allowed opacity-40",
      false: "",
    },
  },
  defaultVariants: {
    variant: "fill",
    iconPosition: "start",
    disabled: false,
    radius: "default",
    size: "small",
  },
});

export type HomeNavItemVariants = VariantProps<typeof homeNavItem>;
