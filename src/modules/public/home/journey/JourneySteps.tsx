import type { ComponentType } from "react";
import { IconAltArrowLeft, IconHeart, IconTarget, IconUser } from "icons";
import type { SvgIcon } from "st/icons/icon.types";

function IconCase({ width = 24, height = 24, className }: Partial<SvgIcon>) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden
    >
      <path
        d="M21.662 8.72C18.652 10.676 17.147 11.654 15.56 12.147a9.96 9.96 0 0 1-7.12 0C6.853 11.654 5.348 10.676 2.338 8.72"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M8 11v2M16 11v2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M9.171 4A3.001 3.001 0 0 1 12 2c1.306 0 2.417.835 2.829 2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M22 14c0-3.771 0-5.657-1.172-6.828-.75-.75-1.793-1.02-3.437-1.117C16.468 6 15.356 6 14 6h-4c-1.356 0-2.468 0-3.391.055-1.644.097-2.687.367-3.437 1.117C2 8.343 2 10.229 2 14s0 5.657 1.172 6.828C4.343 22 6.229 22 10 22h4c3.771 0 5.657 0 6.828-1.172.654-.653.943-1.528 1.071-2.828"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

type Step = {
  label: string;
  icon: ComponentType<SvgIcon> | typeof IconCase;
};

const STEPS: Step[] = [
  { label: "مشتری", icon: IconUser },
  { label: "فرصت فروش", icon: IconTarget },
  { label: "پروژه", icon: IconCase },
  { label: "وفاداری", icon: IconHeart },
];

function StepItem({ label, icon: Icon }: Step) {
  return (
    <div
      className="
        group gap-8x flex cursor-pointer flex-col
        items-center
      "
    >
      <span
        className="
          bg-secondary-500 relative
          isolate flex size-[52px] items-center
          justify-center rounded-full text-white
          transition-all duration-300
          ease-[cubic-bezier(0.22,1,0.36,1)]
          group-hover:-translate-y-1.5
          group-hover:scale-105
          group-hover:shadow-[0_8px_24px_-8px_rgba(0,0,0,0.25)]
          before:absolute before:inset-0 before:-z-10
          before:scale-100 before:rounded-full
          before:bg-current before:opacity-0
          before:transition-all before:duration-500
          group-hover:before:scale-[1.5]
          group-hover:before:opacity-[0.08]
          motion-reduce:transition-none
        "
      >
        <Icon
          width={24}
          height={24}
          className="
            text-font-inverse
            transition-transform duration-300
            ease-[cubic-bezier(0.22,1,0.36,1)]
            group-hover:scale-110
            group-hover:-rotate-15
            motion-reduce:transition-none
          "
        />
      </span>

      <span
        className="
          heading-b5 text-font-default text-center
          whitespace-nowrap
          transition-all duration-300
          ease-out
          group-hover:-translate-y-0.5
          group-hover:opacity-100
          motion-reduce:transition-none
        "
      >
        {label}
      </span>
    </div>
  );
}

function FlowArrow() {
  return (
    <IconAltArrowLeft
      width={16}
      height={16}
      className="text-font-default shrink-0"
      aria-hidden
    />
  );
}

function StepPair({ start, end }: { start: Step; end: Step }) {
  return (
    <div className="gap-16x flex w-full items-center justify-center">
      <div className="flex flex-1 justify-center">
        <StepItem {...start} />
      </div>
      <FlowArrow />
      <div className="flex flex-1 justify-center">
        <StepItem {...end} />
      </div>
    </div>
  );
}

const JourneySteps = () => {
  return (
    <section className="bg-surface-brandSubtle w-full">
      <div className="content-container py-24x">
        <div className="gap-16x flex flex-col md:hidden">
          <StepPair start={STEPS[0]} end={STEPS[1]} />
          <StepPair start={STEPS[2]} end={STEPS[3]} />
        </div>

        <div className="hidden items-center justify-center md:flex">
          {STEPS.map((step, index) => (
            <div key={step.label} className="contents">
              {index > 0 && (
                <span className="px-16x lg:px-24x flex items-center">
                  <FlowArrow />
                </span>
              )}
              <StepItem {...step} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default JourneySteps;
