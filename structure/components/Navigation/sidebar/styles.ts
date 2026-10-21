import { tv } from "tailwind-variants";

export const sidebarNavItem = tv({
  base: "group/nav body-base flex w-full cursor-pointer items-center gap-8x rounded-8r border border-transparent text-start text-font-neutral outline-none focus-ring motion-safe:hover:transition-[color,background-color] motion-safe:hover:duration-150 motion-safe:hover:ease-out hover:bg-surface-brandSubtle hover:text-font-brand data-[selected=true]:bg-linear-to-l data-[selected=true]:from-surface-brandMuted data-[selected=true]:to-surface-brandSubtle data-[selected=true]:shadow-xs data-[selected=true]:font-medium data-[selected=true]:text-font-brand",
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
