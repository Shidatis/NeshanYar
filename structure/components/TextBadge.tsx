import { IVarient } from "st/types/elementTypes";
import { tv } from "tailwind-variants";
import { PropsWithChildren } from "react";

export type TextBadgeColor = IVarient;

interface ITextBadgeProps extends PropsWithChildren {
  color?: TextBadgeColor;
  className?: string;
  isDisabled?: boolean;
}

const TextBadgeStyle = tv({
  base: "body-base",
  variants: {
    color: {
      primary: "text-primary-400 hover:text-font-brand",
      secondary: "text-accent-400 hover:text-font-accent",
      neutral: "text-font-neutralLight hover:text-font-neutral",
      info: "text-info-400 hover:text-font-info",
      accent: "text-accent-400 hover:text-font-accent",
      success: "text-success-300 hover:text-font-success",
      warning: "text-warning-300 hover:text-font-warning",
      error: "text-error-400 hover:text-font-error",
    },
    isDisabled: {
      true: "opacity-50",
      false: "",
    },
  },
  defaultVariants: {
    color: "primary",
    isDisabled: false,
  },
});

const TextBadge: React.FC<ITextBadgeProps> = ({
  color,
  isDisabled,
  className,
  children,
}) => {
  return (
    <div className={TextBadgeStyle({ color, isDisabled, className })}>
      {children}
    </div>
  );
};

export default TextBadge;
