import { AllTab } from "st/constants/tabular";
import { tv } from "tailwind-variants";

export const navItemLink = tv({
  base: [
    "body-base px-16x py-8x rounded-32r relative z-10 inline-flex items-center justify-center border border-transparent",
    "transform-gpu transition-[color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
    "hover:text-font-brand hover:-translate-y-px",
    "motion-reduce:transition-none motion-reduce:hover:translate-y-0",
    "active:scale-[0.98] active:duration-150 motion-reduce:active:scale-100",
  ],
  variants: {
    isActive: {
      true: "text-font-brand",
      false: "text-font-default",
    },
    isDisabled: {
      true: "text-neutral-300 pointer-events-none cursor-not-allowed",
      false: "",
    },
  },
  compoundVariants: [
    {
      isDisabled: true,
      className: ["hover:text-neutral-300 hover:translate-y-0"],
    },
  ],
});

export const SidebarItems: {
  label: string;
  path: string;
  disabled?: boolean;
}[] = [
  AllTab.home,
  AllTab.features,
  AllTab.solutions,
  AllTab.about,
  AllTab.contact,
].map(({ label, link }) => ({ label, path: link }));

export function isNavItemActive(pathname: string, path: string) {
  if (path === "/") return pathname === "/";
  return pathname === path || pathname.startsWith(`${path}/`);
}
