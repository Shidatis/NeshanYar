"use client";
import { tv } from "tailwind-variants";
import { IconAltArrowDown, IconAltArrowUp } from "icons";
import React, { useState } from "react";
import { cn } from "st/utils/utils";

const formAccordionStyle = tv({
    slots: {
        base: "rounded-10r p-16x border border-border-subtle flex flex-col w-full h-fit select-none transition-all duration-300 text-font-default ",
        header: "flex cursor-pointer justify-between items-center select-none gap-8x rounded-8r px-12x py-8x transition-all duration-500 ease-in-out",
        titleWrapper: "flex flex-row items-center gap-8x body-base rounded-6r",
        title: "heading-5 select-none",
        icon: "cursor-pointer transition-transform duration-300 ease-in-out",
        contentWrapper: "grid transition-all duration-500 ease-in-out",
        contentInner: "overflow-hidden",
        content: "transition-all duration-500 ease-in-out",
    },
    variants: {
        variant: {
            default: {
                base: "gap-16x",
                contentWrapper: "grid-rows-[1fr] opacity-100",
                content: "",
            },
            admin: {
                base: "gap-16x",
                contentWrapper: "grid-rows-[1fr] opacity-100",
                content: "",
                header: "bg-surface-default p-12x! rounded-6r",
            },
        },
        isOpen: {
            true: {
                base: "gap-16x",
                contentWrapper: "grid-rows-[1fr] opacity-100",
                content: "",
            },
            false: {
                base: "",
                contentWrapper: "grid-rows-[0fr] opacity-0",
                content: "p-0",
            },
        },
    },
});

interface IFormAccordionProps {
    title: string;
    variant?: "default" | "admin";
    children?: React.ReactNode;
    defaultOpen?: boolean;
    className?: string;
    forceOpen?: boolean;
}

const FormAccordion: React.FC<IFormAccordionProps> = ({
    title,
    variant = "default",
    children,
    defaultOpen = false,
    className,
    forceOpen = false,
}) => {
    const [isOpen, setOpen] = useState<boolean>(defaultOpen);
    const isExpanded = forceOpen || isOpen;

    const styles = formAccordionStyle({ isOpen: isExpanded, variant });

    return (
        <div className={cn(styles.base(), className)}>
            <div className={styles.header()} onClick={() => setOpen((prev) => !prev)}>
                <div className={styles.titleWrapper()}>
                    <h6 className={styles.title()}>{title}</h6>
                </div>
                {!isOpen ? <IconAltArrowDown width={24} height={24} /> : <IconAltArrowUp width={24} height={24} />}
            </div>
            <div className={styles.contentWrapper()}>
                <div className={styles.contentInner()}>
                    <div className={styles.content()}>{children}</div>
                </div>
            </div>
        </div>
    );
};

export default FormAccordion;