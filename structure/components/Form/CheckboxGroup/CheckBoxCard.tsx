import React from "react";
import { FieldStateType } from "st/types/elementTypes";
import { cn } from "st/utils/utils";
import { tv } from "tailwind-variants";

const CheckBoxCardStyle = tv({
  base: "p-8x flex gap-8x items-center rounded-8r border transition-all duration-100 ease-in",
  variants: {
    state: {
      default:
        "bg-surface-brandSubtle border-border-brandSubtle hover:border-border-brand",
      disabled:
        "bg-surface-brandSubtle border-border-brandSubtle opacity-20",
      withValue: "bg-surface-brandMuted border-border-brand",
      error:
        "bg-surface-brandSubtle border-border-brandSubtle hover:border-border-brand",
      success:
        "bg-surface-brandSubtle border-border-brandSubtle hover:border-border-brand",
    },
  },
});

interface ICheckBoxCardProps {
  className?: string;
  label: string;
  description?: string;
  state?: FieldStateType;
  isDisabled?: boolean;
  value?: boolean;
  onChange?: (value: boolean) => void;
}

const CheckBoxCard: React.FC<ICheckBoxCardProps> = ({
  value,
  onChange,
  label,
  description,
  className,
  state,
  isDisabled,
}) => {
  return (
    <div className={CheckBoxCardStyle({ className, state })}>
      <div
        className={cn(
          "rounded-6r h-[28px] w-[28px] shrink-0 border",
          value
            ? "border-border-brand bg-background-primaryDark"
            : "border-border-subtle bg-surface-default",
          isDisabled ? "cursor-default" : "cursor-pointer",
        )}
        onClick={() => !isDisabled && onChange(!value)}
      />
      <div className="gap-8x flex flex-col">
        <label
          className="text-font-default body-base"
          onClick={() => !isDisabled && onChange(!value)}
        >
          {label}
        </label>
        <p className="body-base text-font-neutral">{description}</p>
      </div>
    </div>
  );
};

export default CheckBoxCard;
