import { tv } from "tailwind-variants";

export const sidebarNavItem = tv({
  base: "body-base flex w-full cursor-pointer items-center gap-8x rounded-8r border border-transparent text-start text-font-neutral outline-none transition-colors duration-300 hover:bg-surface-brandMuted hover:text-font-brand data-[selected=true]:bg-surface-brandSubtle data-[selected=true]:font-medium data-[selected=true]:text-font-brand",
  variants: {
    collapsed: {
      true: "justify-center p-12x",
      false: "px-16x py-12x",
    },
    level: {
      root: "",
      sub: "py-8x",
    },
  },
  defaultVariants: {
    collapsed: false,
    level: "root",
  },
});
