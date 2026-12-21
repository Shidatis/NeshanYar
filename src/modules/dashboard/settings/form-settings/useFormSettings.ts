"use client";

import { useMemo } from "react";
import { GetApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { useApiQuery } from "st/hooks/useApi";
import { multiplyValidator } from "st/utils/utils";
import type {
  FormSettingData,
  FormSettingField,
  FormSettingKey,
} from "./formSettings.types";

/** Removed from product UI; ignore if API still returns them. */
export const CUSTOMER_FORM_EXCLUDED_FIELDS = new Set([
  "email",
  "company",
  "companyName",
]);

type Options = {
  enabled?: boolean;
  excludeFields?: ReadonlySet<string>;
};

type FieldValidate = (value: any, values: any) => string | undefined;

export type FormSettingsHelpers = {
  isLoading: boolean;
  fields: FormSettingField[];
  byField: Map<string, FormSettingField>;
  isVisible: (field: string, fallback?: boolean) => boolean;
  isRequired: (field: string, fallback?: boolean) => boolean;
  labelOf: (field: string, fallback: string) => string;
  validateOf: (
    field: string,
    fallbackRequired?: boolean,
    extra?: FieldValidate[],
  ) => FieldValidate | undefined;
};

export function useFormSettings(
  formKey: FormSettingKey,
  { enabled = true, excludeFields }: Options = {},
): FormSettingsHelpers {
  const { data, isLoading } = useApiQuery<{ data?: FormSettingData }>({
    url: GetApi.settingsForm.url(formKey),
    queryKey: GetApi.settingsForm.key(formKey),
    queryOptions: { enabled },
  });

  const fields = useMemo(() => {
    const list = data?.data?.fields ?? [];
    if (!excludeFields?.size) return list;
    return list.filter((item) => !excludeFields.has(item.field));
  }, [data, excludeFields]);

  const byField = useMemo(() => {
    const map = new Map<string, FormSettingField>();
    for (const item of fields) map.set(item.field, item);
    return map;
  }, [fields]);

  return useMemo(() => {
    const isVisible = (field: string, fallback = true) => {
      const setting = byField.get(field);
      if (!setting) return fallback;
      return setting.alwaysRequired || setting.visible;
    };

    const isRequired = (field: string, fallback = false) => {
      const setting = byField.get(field);
      if (!setting) return fallback;
      return setting.alwaysRequired || setting.required;
    };

    const labelOf = (field: string, fallback: string) =>
      byField.get(field)?.label || fallback;

    const validateOf = (
      field: string,
      fallbackRequired = false,
      extra: FieldValidate[] = [],
    ): FieldValidate | undefined => {
      const rules = [
        ...(isRequired(field, fallbackRequired) ? [validators.required] : []),
        ...extra,
      ];
      if (!rules.length) return undefined;
      return multiplyValidator(rules);
    };

    return {
      isLoading,
      fields,
      byField,
      isVisible,
      isRequired,
      labelOf,
      validateOf,
    };
  }, [byField, fields, isLoading]);
}
