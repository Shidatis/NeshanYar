export const FORM_SETTING_KEYS = [
  "customer",
  "sales_opportunity",
  "project",
  "invoice",
] as const;

export type FormSettingKey = (typeof FORM_SETTING_KEYS)[number];

export type FormSettingField = {
  field: string;
  label: string;
  alwaysRequired: boolean;
  visible: boolean;
  required: boolean;
};

export type FormSettingData = {
  formKey: FormSettingKey | string;
  label: string;
  fields: FormSettingField[];
};

export type FormFieldDraft = {
  visible: boolean;
  required: boolean;
};

export type UpdateFormSettingsBody = {
  fields: Array<{
    field: string;
    visible: boolean;
    required: boolean;
  }>;
};
