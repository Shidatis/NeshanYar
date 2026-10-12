"use client";

import { tv, type VariantProps } from "tailwind-variants";
import { useState } from "react";
import { cn } from "st/utils/utils";
import { IconAltArrowDown } from "icons";

export const accordionVariants = tv({
  slots: {
    root: [
      "group rounded-16r border border-border-subtle bg-surface-defaultWhite ",
      "flex flex-col gap-4x overflow-hidden transition-all",
      "p-4x",
    ],

    trigger: [
      "flex w-full items-center justify-between cursor-pointer",
      "p-8x transition-all duration-150",
    ],

    title: "transition-colors duration-150",

    icon: "transition-transform duration-300",

    contentWrapper: ["grid transition-all duration-300 ease-in-out"],

    content: [
      "overflow-hidden ",
      "text-font-neutral",
      "flex flex-col gap-4x",
    ],
  },

  variants: {
    size: {
      sm: {
        title: "heading-6",
        content: "body-xs",
      },

      md: {
        title: "body-base",
        content: "heading-6",
      },

      lg: {
        title: "heading-5",
        content: "body-base",
      },
    },
    isOpen: {
      true: "",
      false: "",
    },

    variant: {
      default: {
        root: "",
        title: "",
        icon: "",
      },

      primary: {
        root: "border-primary",
        title: "text-primary",
        icon: "text-primary",
      },
    },
  },
  compoundVariants: [
    {
      isOpen: true,
      variant: "default",
      class: {
        root: "border-border-strong",
        title: "text-font-default",
        icon: "text-font-default",
      },
    },
    {
      isOpen: false,
      variant: "default",
      class: {
        root: "border-border-subtle hover:border-border-strong",
        title: "text-font-neutral group-hover:text-font-default",
        icon: "text-font-neutral group-hover:text-font-default",
      },
    },
  ],
  defaultVariants: {
    size: "md",
    variant: "default",
  },
});

type AccordionVariants = VariantProps<typeof accordionVariants>;

type Props = {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
  className?: string;
} & AccordionVariants;

export default function FaqItem({
  title,
  children,
  defaultOpen = false,
  size,
  variant,
  className,
}: Props) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  const styles = accordionVariants({
    size,
    variant,
    isOpen,
  });

  return (
    <div className={styles.root({ className })}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={styles.trigger()}
      >
        <span className={styles.title()}>{title}</span>

        <IconAltArrowDown
          className={cn(styles.icon(), isOpen ? "rotate-180" : "rotate-0")}
        />
      </button>

      <div
        className={cn(
          styles.contentWrapper(),
          isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
      >
        <div className={styles.content()}>
          <div className="bg-border-subtle h-px w-full" />
          <div className="p-8x text-right">{children}</div>
        </div>
      </div>
    </div>
  );
}
