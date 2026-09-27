"use client";

import { cn } from "st/utils/utils";
import { tv } from "tailwind-variants";
export type InfoItem = {
    label: string;
    value: string | number;
    colSpan?: 1 | 2;
  }
interface IDetailCardProps {
    title: string;
    icon: React.ReactNode;
    variant?: "primary" | "default";
    details: InfoItem[];
    footer?: React.ReactNode;
    className?: string;
}

const headerVariants = tv({
    base: "flex flex-row items-center gap-8x p-16x border-b border-border-subtle rounded-t-12r",
    variants: {
        variant: {
            primary: "bg-primary-500 text-font-inverse",
            default: " text-font-default",
        },
    },
});

const DetailCard = ({ title, icon, variant = "default", details, footer, className }: IDetailCardProps) => {
    return (
        <div className={cn("bg-surface-defaultWhite rounded-12r border border-border-subtle", className)}>
            <div className={headerVariants({ variant })}>
                {icon}
                <h6 className="heading-b6">{title}</h6>
            </div>
            <div className={cn("grid gap-16x p-16x grid-cols-2", footer && "border-b border-border-subtle border-dashed")}>
                {details.map((item) => (
                    <div
                    key={item.label}
                    className={cn(
                        "flex flex-col gap-8x",
                        item.colSpan === 2 && "col-span-2"
                    )}
                    >
                    <h6 className="heading-6 text-font-neutral">
                        {item.label}
                    </h6>

                    <p className="body-base text-font-default">{item.value}</p>
                    </div>
                ))}
            </div>
            {footer && <div className="p-16x">{footer}</div>}
        </div>
    );
}

export default DetailCard;