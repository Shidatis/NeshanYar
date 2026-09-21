"use client";

import Button from "st/components/Button";
import { formatCompactPrice } from "st/utils/unitDisplay";

interface ProjectsCardProps {
    title: string;
    customer: string;
    price: number;
    sellerName:string;
    nextStep: string;
    onActionClick: () => void;
}

const ProjectsCard = ({ title, customer, price, sellerName, nextStep, onActionClick }: ProjectsCardProps) => {
    return (
        <div className="group flex flex-col gap-12x p-12x rounded-6r border border-border-subtle transition-all duration-400 ease-in-out hover:border-border-brandSubtle">
            <div className="flex flex-col gap-12x pb-12x border-b border-border-subtle">
                <div className="flex flex-row items-center justify-between">
                    <h6 className="heading-b6 text-font-default">
                        {title}
                    </h6>
                    <h6 className="heading-b6 text-font-default">
                        {formatCompactPrice(price)}
                    </h6>
                </div>
                <p className="body-base text-font-neutral">
                    {customer}
                </p>
            </div>
            <div className="flex flex-row items-center justify-between">
                <h6 className="heading-6 text-font-default">
                    مسئول: <span>{sellerName}</span>
                </h6>
                <Button size="md" variant="outlined" color="ghost" onPress={onActionClick}>
                    مدیریت فرصت
                </Button>
            </div>
            <p className="body-base text-font-neutral bg-surface-brandSubtle p-8x rounded-8r">
                اقدام بعدی: <span className="text-font-default">{nextStep}</span>
            </p>
        </div>
    );
}

export default ProjectsCard;