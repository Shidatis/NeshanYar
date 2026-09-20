import { FieldValues, Path, UseFormReturn } from "react-hook-form";

export function resetExcept<T extends FieldValues>(
  methods: UseFormReturn<T>,
  exceptFields: Path<T>[],
): void {
  const allFields = Object.keys(methods.getValues()) as Path<T>[];

  allFields.forEach((field) => {
    if (!exceptFields.includes(field)) {
      methods.unregister(field);
    }
  });
}

export function clearFormFields(methods: any, fields: string[]): void {
  fields.forEach((field) => {
    methods.setValue(field, null);
  });
}

export const clearAllFields = (methods) => {
  const currentValues = methods.getValues();
  const emptyValues = Object.keys(currentValues).reduce((acc, key) => {
    if (Array.isArray(currentValues[key])) {
      acc[key] = [];
    } else if (typeof currentValues[key] === "number") {
      acc[key] = undefined;
    } else {
      acc[key] = "";
    }
    return acc;
  }, {} as any);

  methods.reset(emptyValues);
};
