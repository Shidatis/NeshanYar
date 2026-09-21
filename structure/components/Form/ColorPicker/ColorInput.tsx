import React from "react";

import FieldFrame from "../FieldFrame";
import { DefaultFieldProps } from "st/types/elementTypes";
// import { cn } from "st/utils/utils";

import { Input, parseColor } from "react-aria-components";
import { ColorPicker } from "./model1/ColorPicker";

// import MyColorPicker from "./ColorBox";

export interface IColorInputProps extends DefaultFieldProps {
  value?: string | null;
  onChange: (value?: string | null) => void;
}

const ColorInput: React.FC<IColorInputProps> = ({
  value,
  onChange,
  placeholder,
  label,
  Right,
  // Left,
  state,
  size,
  groupOnClick,
  description,
  errorMessage,
  // className,
  hasSub,
  hasStar,
  hasClear,
  // isDisabled,
}) => {
  // const ariaLabel = label?.toString() || placeholder || "color-input";

  return (
    <div

    //   isDisabled={isDisabled}
    >
      <FieldFrame
        label={label}
        Right={Right}
        Left={
          <ColorPicker
            value={value ? parseColor(value) : undefined}
            onChange={(color) => onChange(color.toString("hex"))}
          />
        }
        state={state}
        size={size}
        groupOnClick={groupOnClick}
        description={description}
        errorMessage={errorMessage}
        hasSub={hasSub}
        hasStar={hasStar}
        hasClear={hasClear && !!value}
        clearValue={() => onChange(null)}
      >
        <div className="flex h-full w-full items-center gap-2">
          <Input
            value={value ?? ""}
            readOnly
            placeholder={placeholder}
            className="react-aria-Input w-full text-end ltr"
          />
        </div>
      </FieldFrame>
    </div>
  );
};

export default ColorInput;
