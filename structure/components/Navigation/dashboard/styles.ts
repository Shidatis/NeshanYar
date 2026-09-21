import { tv, type VariantProps } from "tailwind-variants";

export const dashboardNavItem = tv({
  base: "body-base flex w-full cursor-pointer items-center text-start outline-none transition-colors duration-300 ease-in-out",
  variants: {
    variant: {
      root: "p-12x border-r-2 border-transparent data-[selected=true]:border-r-2",
      rootFull:
        "p-12x rounded-8r border border-transparent hover:border-border-brand hover:bg-surface-brandSubtle hover:text-font-brand data-[selected=true]:border-border-brand data-[selected=true]:bg-surface-brandSubtle data-[selected=true]:text-font-brand",
      sub: "p-8x pr-16x text-font-default!",
    },
    tone: {
      default:
        "text-font-neutral hover:border-border-brand hover:text-font-brand data-[selected=true]:bg-surface-brandSubtle data-[selected=true]:text-font-brand data-[selected=true]:border-border-brand",
      danger:
        "text-font-error hover:border-border-error hover:bg-surface-errorSubtle hover:text-font-error data-[selected=true]:bg-background-errorLight data-[selected=true]:font-medium",
    },
    collapsed: {
      true: "",
      false: "",
    },
    disabled: {
      true: "pointer-events-none cursor-not-allowed opacity-40",
      false: "",
    },
  },
  compoundVariants: [
    {
      variant: ["root", "rootFull"],
      collapsed: true,
      class: "md:max-lg:justify-center md:max-lg:px-8x",
    },
  ],
  defaultVariants: {
    variant: "root",
    tone: "default",
    collapsed: false,
    disabled: false,
  },
});

export type DashboardNavItemVariants = VariantProps<typeof dashboardNavItem>;
export type DashboardNavItemVariant = NonNullable<DashboardNavItemVariants["variant"]>;
export type DashboardNavItemTone = NonNullable<DashboardNavItemVariants["tone"]>;

/** برای دکمه‌ی هدر گروه و جاهای دیگر که Link نیستند */
export const getDashboardNavItemClassName = (opts?: DashboardNavItemVariants) =>
  dashboardNavItem(opts);
