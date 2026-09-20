import { Checkbox as CheckboxAria } from "react-aria-components";
import { checkBoxStyle } from "st/components/Form/Checkbox";
import { cn } from "st/utils/utils";

interface ISelectionCheckboxProps {
  label: string;
  slot?: string;
  isSelected?: boolean;
  onChange?: (isSelected: boolean) => void;
  className?: string;
}

const SelectionCheckbox: React.FC<ISelectionCheckboxProps> = ({
  label,
  slot,
  isSelected,
  onChange,
  className,
}) => (
  <CheckboxAria
    slot={slot}
    aria-label={label}
    isSelected={isSelected}
    onChange={onChange}
    className={cn(
      "checkbox-aria flex w-full items-center justify-center",
      className,
    )}
  >
    {({ isSelected, isIndeterminate, isDisabled }) => (
      <div
        className={cn(
          checkBoxStyle({
            state: isDisabled
              ? "disabled"
              : isSelected || isIndeterminate
                ? "withValue"
                : "default",
            value: isSelected || isIndeterminate,
          }),
          isIndeterminate && "opacity-60",
        )}
      />
    )}
  </CheckboxAria>
);

export default SelectionCheckbox;
