import { DefaultFieldProps } from "st/types/elementTypes";
import FieldFrame from "./FieldFrame";
import { Input } from "react-aria-components";
import { useRef, useState } from "react";
import { cn } from "st/utils/utils";
// import { IconIcAltArrowDown } from "icons";
import { useClickOutside } from "st/hooks/useClickOutside";

type chooseTimeValue = [number] | [number, number] | null;

interface IChooseTimer extends DefaultFieldProps {
  items: [number, number];
  value: chooseTimeValue;
  onChange: (value: chooseTimeValue) => void;
}

const ChooseTimer: React.FC<IChooseTimer> = ({
  label,
  items,
  value,
  onChange,
  placeholder,
  errorMessage,
}) => {
  const [isOpen, setOpen] = useState<boolean>(false);

  const toggle = () => setOpen((prev) => !prev);

  const totalItems = [];
  for (let i = items[0]; i < items[1] + 1; i++) totalItems.push(i);

  const dropDownRef = useRef(null);

  useClickOutside({
    ref: dropDownRef,
    enabled: isOpen,
    handler: () => setOpen(false),
  });

  return (
    <div ref={dropDownRef} className="w-full">
      <FieldFrame
        label={label}
        errorMessage={errorMessage}
        groupOnClick={toggle}
        onLabelClick={toggle}
        // Left={
        //   <IconIcAltArrowDown
        //     className={cn(
        //       "animate-in cursor-pointer duration-300",
        //       isOpen ? "rotate-180" : "",
        //     )}
        //   />
        // }
      >
        <Input value={ShowValue(value)} placeholder={placeholder} readOnly />
      </FieldFrame>
      <div
        className={cn(
          "my-2 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4",
          "overflow-hidden transition-all duration-300",
          isOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0",
        )}
      >
        {totalItems.map((item, ix) => (
          <TimeBox
            key={item + "-" + ix}
            date={item}
            isSelected={checkSelected(item, value)}
            onSelect={(v: number) => {
              let finalValue: chooseTimeValue;

              if (!value || value.length === 2) finalValue = [v];
              else finalValue = value[0] > v ? [v, value[0]] : [value[0], v];

              onChange(finalValue);
            }}
          />
        ))}
      </div>
    </div>
  );
};

const TimeBox = ({ date, isSelected, onSelect }) => {
  const content = date + ":00";
  return (
    <div
      className={cn(
        "rounded-4 animate-in body-base px-4x py-1x w-full cursor-pointer text-center duration-100 select-none",
        isSelected
          ? "bg-primary-500 text-white"
          : "bg-primary-soft text-primary-500 hover:bg-primary-300",
      )}
      onClick={() => onSelect(date)}
    >
      {content}
    </div>
  );
};

const checkSelected = (item: number, items: chooseTimeValue) => {
  if (!items) return false;

  if (items.length === 1) return item === items[0];

  if (items.length === 2) return item >= items[0] && item <= items[1];

  return false;
};

const ShowValue = (value: chooseTimeValue): string => {
  if (!value) return "";

  if (value.length === 1) {
    return `از ${value[0]}`;
  }

  if (value.length === 2) {
    return `از ${value[0]} تا ${value[1]}`;
  }
};

export default ChooseTimer;
