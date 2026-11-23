"use client";

import {
  I18nProvider,
  Tab as RACTab,
  TabList as RACTabList,
  TabPanel as RACTabPanel,
  Tabs as RACTabs,
} from "react-aria-components";
import { cn } from "st/utils/utils";
import type { ITabProps } from "st/types/elementTypes";
import { tv } from "tailwind-variants";

const tabVariants = tv({
  base: "body-base outline-none cursor-pointer transition-colors ease-in-out duration-300 flex items-center justify-center p-8x focus-ring data-[disabled=true]:opacity-40 data-[disabled=true]:cursor-not-allowed data-[disabled=true]:pointer-events-none",
  variants: {
    variant: {
      underlined:
        "border-b-2 border-border-subtle text-font-neutral transition-[border-color,color] duration-300 hover:border-font-default hover:text-font-default data-[selected=true]:border-border-brand data-[selected=true]:text-font-brand",
      filled:
        "text-font-default hover:bg-surface-brandMuted data-[selected=true]:bg-primary-500 data-[selected=true]:text-white",
      outlined:
        "border border-transparent text-font-default hover:border-border-brandSubtle hover:bg-surface-brandSubtle data-[selected=true]:border-borrder-brand data-[selected=true]:bg-surface-brandMuted",
      segmented:
        "border border-transparent text-font-default transition-[background-color,border-color,color,box-shadow] duration-300 hover:bg-surface-brandSubtle data-[selected=true]:border-border-brand data-[selected=true]:bg-surface-brandMuted data-[selected=true]:shadow-sm",
      underlineBar:
        "rounded-none border-b border-border-subtle body-base text-neutral-400 px-8x pt-8x pb-12x whitespace-nowrap transition-colors duration-300 hover:text-font-default data-[selected=true]:text-primary-600 dark:data-[selected=true]:text-font-brand",
    },
    shape: {
      rounded: "rounded-full",
      default: "rounded-8r",
    },
  },
  compoundVariants: [
    {
      variant: "underlined",
      className: "rounded-none",
    },
    {
      variant: "underlineBar",
      className: "rounded-none",
    },
  ],
  defaultVariants: {
    variant: "underlined",
    shape: "default",
  },
});

function Tab({
  children,
  variant = "filled",
  shape = "default",
  disabled = false,
  className,
  ...props
}: ITabProps) {
  return (
    <RACTab
      className={cn(tabVariants({ variant, shape }), className)}
      isDisabled={disabled}
      {...props}
    >
      {children}
    </RACTab>
  );
}

const tabListVariants = tv({
  base: "flex flex-row",
  variants: {},
});

/**
 * React Aria maps ArrowLeft / ArrowRight from the LOCALE direction, not from
 * the DOM: without an I18nProvider it uses navigator.language. The app is RTL
 * (html dir="rtl"), so an LTR browser locale (e.g. en-US) reversed the arrow
 * keys. The provider is scoped to the tab list only (its keyboard delegate);
 * tab panels and formatting elsewhere keep the default locale.
 */
const TAB_LIST_DIRECTION_LOCALE = { rtl: "fa-IR", ltr: "en-US" } as const;

function TabList({
  className,
  direction = "rtl",
  ...props
}: React.ComponentProps<typeof RACTabList> & {
  /** Visual direction of the tab row (default: the app's RTL). */
  direction?: "rtl" | "ltr";
}) {
  return (
    <I18nProvider locale={TAB_LIST_DIRECTION_LOCALE[direction]}>
      <RACTabList className={cn(tabListVariants(), className)} {...props} />
    </I18nProvider>
  );
}

function TabPanel({
  className,
  ...props
}: React.ComponentProps<typeof RACTabPanel>) {
  return (
    <RACTabPanel
      className={cn(
        "outline-none",
        "entering:animate-in entering:fade-in entering:slide-in-from-bottom-1 entering:duration-300",
        className,
      )}
      {...props}
    />
  );
}

export { Tab, TabList, TabPanel, RACTabs as Tabs };
