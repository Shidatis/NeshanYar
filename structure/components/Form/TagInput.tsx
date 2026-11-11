import React, { useState } from "react";
import FieldFrame from "./FieldFrame";
import { Input, TextField } from "react-aria-components";
import { cn } from "st/utils/utils";
import { DefaultFieldProps } from "st/types/elementTypes";
import { IconAdd, IconClose } from "icons";
import Button from "../Button";

export interface INumberFieldProps extends DefaultFieldProps {
  value?: string[] | null;
  onChange: (value?: string[] | null) => void;
  isDisabled?: boolean;
  max?: number;
  minLength?: number;
}

const TagInput: React.FC<INumberFieldProps> = ({
  value,
  onChange,
  isDisabled,
  className,
  label,
  placeholder,
  state,
  size,
  groupOnClick,
  description,
  errorMessage,
  hasSub,
  hasStar,
  starColor,
  groupClassName,
  Right,
  Left,
  max,
  minLength = 3,
  ...rest
}) => {
  const ariaLabel =
    (!!label && label.toLocaleString()) || placeholder || "tagInput";

  const [inputValue, setInputValue] = useState<string>("");

  const handleEnter = (e) => {
    e?.preventDefault?.();
    e?.stopPropagation?.();
    if (inputValue === "" || inputValue.length < minLength) return;
    if (value?.includes(inputValue)) return;
    onChange([...(value ? value : []), inputValue]);
    setInputValue("");
  };

  const handleDelete = (item: string) => {
    const filterData = value?.filter((it) => it !== item);
    onChange(filterData);
  };

  return (
    <TextField
      isDisabled={isDisabled || value?.length >= max}
      value={inputValue}
      onChange={setInputValue}
      className={cn("gap-4x flex w-full flex-col", className)}
      aria-label={ariaLabel}
    >
      <FieldFrame
        label={label}
        Right={Right}
        Left={
          <>
            {Left}
            {inputValue.length >= minLength && (
              <Button
                onPress={handleEnter}
                color="accent"
                iconLeft={<IconAdd />}
                size="sm"
              />
            )}
          </>
        }
        state={value?.length >= max ? "disabled" : state}
        size={size}
        groupOnClick={groupOnClick}
        description={description}
        errorMessage={errorMessage}
        hasSub={hasSub}
        groupOnMouseDownCapture={(e: any) => {
          if (e.target.tagName !== "INPUT") {
            e.preventDefault();
            const input = e.currentTarget.querySelector("input");
            input?.focus();
          }
        }}
        hasStar={hasStar}
        starColor={starColor}
        groupClassName={groupClassName}
      >
        <Input
          type="text"
          placeholder={placeholder}
          className="react-aria-Input h-full"
          onKeyDown={(e) => e.code === "Enter" && handleEnter(e)}
          {...rest}
        />
      </FieldFrame>
      {value && value.length > 0 && (
        <div className="gap-8x flex flex-wrap">
          {value.map((it, ix) => (
            <div
              key={it + "-" + ix}
              className="gap-8x bg-surface-brandMuted rounded-6r p-4x text-primary-400 flex items-center"
            >
              <span className="body-xs">{it}</span>
              <IconClose
                className="cursor-pointer"
                onClick={() => handleDelete(it)}
              />
            </div>
          ))}
        </div>
      )}
    </TextField>
  );
};

export default TagInput;
