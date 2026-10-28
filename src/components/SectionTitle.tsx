import type { ElementType, ReactNode } from "react";
import { cn } from "tailwind-variants";

type SectionTitleProps = {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  titleClassName?: string;
  barClassName?: string;
};

const SectionTitle = ({
  children,
  as: Heading = "h2",
  className,
  titleClassName,
  barClassName,
}: SectionTitleProps) => {
  return (
    <div className={cn("gap-8x flex flex-col", className)}>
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
