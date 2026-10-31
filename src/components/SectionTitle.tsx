import type { ElementType, ReactNode } from "react";
import { cn } from "tailwind-variants";

type SectionTitleProps = {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  titleClassName?: string;
  barClassName?: string;
  /** Reveal on enter (needs RevealObserver on the page) */
  reveal?: boolean;
};

const SectionTitle = ({
  children,
  as: Heading = "h2",
  className,
  titleClassName,
  barClassName,
  reveal,
}: SectionTitleProps) => {
  return (
    <div
      data-reveal={reveal ? "title" : undefined}
      className={cn("gap-8x flex flex-col", className)}
    >
      <Heading className={cn("heading-b5", titleClassName)}>{children}</Heading>
      <div
        aria-hidden
        className={cn(
          "from-primary-500 to-primary-700 h-[6px] w-10 rounded-full bg-linear-to-r",
          barClassName,
        )}
      />
    </div>
  );
};

export default SectionTitle;
