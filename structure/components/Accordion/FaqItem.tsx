"use client";

import { tv, type VariantProps } from "tailwind-variants";
import { useId, useState } from "react";
import { cn } from "st/utils/utils";
import { IconAltArrowDown, IconAltArrowUp } from "icons";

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

    content: ["overflow-hidden ", "text-font-neutral", "flex flex-col gap-4x"],

    divider: "h-px w-full",

    contentInner: "text-start",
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
        divider: "bg-border-subtle",
        contentInner: "p-8x",
      },

      primary: {
        root: "border-border-brandSubtle",
        title: "text-font-brand",
        icon: "text-font-brand",
        divider: "bg-border-brandSubtle",
        contentInner: "p-8x",
      },
    },
  },
  compoundVariants: [
    {
      isOpen: true,
      variant: "default",
      class: {
        root: "border-border-subtle",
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
    {
      isOpen: true,
      variant: "primary",
      class: {
        root: "border-border-brandSubtle",
        title: "text-font-brand",
        icon: "text-font-brand",
      },
    },
    {
      isOpen: false,
      variant: "primary",
      class: {
        root: "border-border-brandSubtle hover:border-border-brand",
        title: "text-font-brand group-hover:text-font-brand",
        icon: "text-font-brand group-hover:text-font-brand",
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
  isDisabled?: boolean;
} & AccordionVariants;

export default function FaqItem({
  title,
  children,
  defaultOpen = false,
  size,
  variant,
  className,
  isDisabled = false,
}: Props) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const contentId = useId();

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
        disabled={isDisabled}
        aria-expanded={isOpen}
        aria-controls={contentId}
      >
        <span className={styles.title()}>{title}</span>

        {!isOpen ? (
          <IconAltArrowDown
            width={24}
            height={24}
            aria-hidden
            className="text-font-brand"
          />
        ) : (
          <IconAltArrowUp
            width={24}
            height={24}
            aria-hidden
            className="text-font-brand"
          />
        )}
      </button>

      <div
        id={contentId}
        role="region"
        aria-hidden={!isOpen}
        inert={!isOpen}
        className={cn(
          styles.contentWrapper(),
          isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
      >
        <div className={styles.content()}>
          <div className={styles.divider()} />
          <div className={styles.contentInner()}>{children}</div>
        </div>
      </div>
    </div>
  );
}
