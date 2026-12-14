"use client";
import React from "react";
import { Controller, useFormContext } from "react-hook-form";
import { FieldPathValue, FieldValues } from "react-hook-form";
import Checkbox from "./Checkbox";
import { RFieldType } from "st/types/elementTypes";

type FieldStateType = "default" | "withValue" | "error" | "disabled";

const isRequiredValidate = (
  validate: RFieldType["validate"],
): boolean =>
  typeof validate === "function" &&
  (validate as { isRequiredValidator?: boolean }).isRequiredValidator === true;

export const getFieldState = <TFieldValues extends FieldValues>(
  value: FieldPathValue<TFieldValues, any>,
  isDisabled: boolean,
  hasError: boolean,
): FieldStateType => {
  if (hasError) {
    return "error";
  }
  if (isDisabled) return "disabled";

  const hasValue =
    value !== undefined &&
    value !== null &&
    value !== "" &&
    value !== false &&
    (!Array.isArray(value) || value.length > 0);

  return hasValue ? "withValue" : "default";
};

const RField: React.FC<RFieldType> = ({
  name,
  Component,
  validate,
  onChange: onChangeProp,
  control: controlProp,
  ...rest
}) => {
  const { control: contextControl } = useFormContext();
  const control = controlProp ?? contextControl;
  const requiredField = isRequiredValidate(validate);

  return (
    <Controller
      name={name}
      control={control}
      rules={{ validate }}
      {...(Component === Checkbox ? { defaultValue: false as const } : {})}
      render={({ field, fieldState: { error } }) => {
        const state = getFieldState(
          field.value,
          rest.isDisabled ?? false,
          !!error?.message,
        );

        const handleChange = (value: any) => {
          field.onChange(value);
          onChangeProp?.(value);
        };

        return (
          <Component
            {...rest}
            {...field}
            hasStar={rest.hasStar ?? requiredField}
            starColor={rest.starColor ?? (requiredField ? "error" : undefined)}
            errorMessage={error?.message}
            state={state}
            onChange={handleChange}
          />
        );
      }}
    />
  );
};

export default React.memo(RField);
