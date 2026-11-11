"use client";
import { tv } from "tailwind-variants";
import { IconAltArrowDown, IconAltArrowUp } from "icons";
import React, { useState } from "react";
import { cn } from "st/utils/utils";

const formAccordionStyle = tv({
    slots: {
        base: "rounded-12r p-24x border border-border-subtle bg-surface-default flex flex-col w-full h-fit select-none transition-all duration-300 text-font-default",
        header: "flex cursor-pointer justify-between items-center select-none gap-12x transition-all duration-500 ease-in-out focus-ring",
        titleWrapper: "flex flex-row items-center gap-8x body-base rounded-6r",
        title: "heading-b6 select-none",
        icon: "cursor-pointer transition-transform duration-300 ease-in-out",
        contentWrapper: "grid transition-all duration-500 ease-in-out",
        contentInner: "overflow-hidden min-h-0",
        content: "transition-all duration-500 ease-in-out",
    },
    variants: {
        variant: {
            default: {},
            admin: {
                header: "bg-surface-default p-12x! rounded-6r",
            },
        },
        isOpen: {
            true: {
                base: "gap-16x",
                contentWrapper: "grid-rows-[1fr] opacity-100",
                header: "pb-12x border-b border-border-subtle",
            },
            false: {
                base: "gap-0",
                contentWrapper: "grid-rows-[0fr] opacity-0",
                content: "p-0",
                header: "border-b border-b-transparent",
            },
        },
    },
});

interface IFormAccordionProps {
    title: string;
    description?: string;
    icon?: React.ReactNode;
    variant?: "default" | "admin";
    children?: React.ReactNode;
    childrenClassName?:string
    defaultOpen?: boolean;
    className?: string;
    forceOpen?: boolean;
}

const FormAccordion: React.FC<IFormAccordionProps> = ({
    title,
    description,
    icon,
    variant = "default",
    children,
    childrenClassName,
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
                    {icon && 
                    <div className="rounded-8r bg-surface-brandSubtle p-8x border border-border-brand flex items-center justify-center text-font-brand">
                        {icon}
                    </div>}
                    <div className="flex flex-col gap-4x">
                    <h6 className={styles.title()}>{title}</h6>
                    {description && <p className="body-base text-font-neutral">{description}</p>}
                    </div>
                </div>
                {!isExpanded ? <IconAltArrowDown width={24} height={24} /> : <IconAltArrowUp width={24} height={24} />}
            </div>
            <div className={styles.contentWrapper()}>
                <div className={styles.contentInner()}>
                    <div className={styles.content({className:childrenClassName})}>{children}</div>
                </div>
            </div>
        </div>
    );
};

export default FormAccordion;