"use client";

interface OpportunitiesOnboardingTourCardProps {
    title: string;
    description: string;
}

const OpportunitiesOnboardingTourCard = ({ title, description }: OpportunitiesOnboardingTourCardProps) => {
    return (
        <div className="group flex flex-col gap-8x p-12x rounded-10r bg-surface-white border border-border-subtle transition-all duration-400 ease-in-out hover:border-border-brandSubtle">
            <h6 className="heading-6 text-font-default group-hover:text-font-brand">
                {title}
            </h6>
            <p className="body-base text-font-neutral">
                {description}
            </p>
        </div>
    );
}

export default OpportunitiesOnboardingTourCard;