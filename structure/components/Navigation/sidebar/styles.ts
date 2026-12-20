import { tv } from "tailwind-variants";

/** بدنهٔ سایدبار روشن است؛ گرادیان فقط روی نوار پنل می‌آید. */
export type SidebarTone = "dashboard" | "accounting" | "admin";

export const sidebarToneFromPath = (pathname: string): SidebarTone => {
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return "admin";
  if (pathname === "/accounting" || pathname.startsWith("/accounting/")) {
    return "accounting";
  }
  return "dashboard";
};

export const sidebarTone = tv({
  base: "sidebar-panel",
  variants: {
    tone: {
      dashboard: "sidebar-tone-dashboard",
      accounting: "sidebar-tone-accounting",
      admin: "sidebar-tone-admin",
    },
  },
  defaultVariants: {
    tone: "dashboard",
  },
});

export const sidebarNavItem = tv({
  base: "group/nav body-base flex w-full cursor-pointer items-center gap-8x rounded-8r border border-transparent text-start text-font-neutral outline-none focus-ring motion-safe:hover:transition-[color,background-color] motion-safe:hover:duration-150 motion-safe:hover:ease-out hover:bg-surface-brandSubtle hover:text-font-brand data-[selected=true]:bg-linear-to-l data-[selected=true]:from-surface-brandMuted data-[selected=true]:to-surface-brandSubtle data-[selected=true]:shadow-xs data-[selected=true]:font-medium data-[selected=true]:text-font-brand",
  variants: {
    collapsed: {
      true: "justify-center p-12x",
      false: "px-12x py-12x",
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
