"use client";

import { useEffect, useState } from "react";
import type { Key } from "react-stately";
import Badge from "st/components/Badge";
import Button from "st/components/Button";
import Checkbox from "st/components/Form/Checkbox";
import LoadingSpinner from "st/components/LoadingSpinner";
import RFilledTabs from "st/components/Tab/RFilledTabs";
import { GetApi } from "st/constants/api";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import {
  FORM_SETTING_KEYS,
  type FormFieldDraft,
  type FormSettingData,
  type FormSettingField,
  type FormSettingKey,
  type UpdateFormSettingsBody,
} from "./formSettings.types";
import { CUSTOMER_FORM_EXCLUDED_FIELDS } from "./useFormSettings";

type Props = {
  enabled?: boolean;
};

const FORM_TABS = [
  { id: "customer", label: "فرم مشتریان" },
  { id: "sales_opportunity", label: "فرم فرصت‌های فروش" },
] as const satisfies ReadonlyArray<{ id: FormSettingKey; label: string }>;

const isFormSettingKey = (value: string): value is FormSettingKey =>
  (FORM_SETTING_KEYS as readonly string[]).includes(value);

const buildDraft = (
  fields: FormSettingField[],
): Record<string, FormFieldDraft> => {
  const nextDraft: Record<string, FormFieldDraft> = {};
  for (const item of fields) {
    nextDraft[item.field] = {
      visible: item.visible,
      required: item.required,
    };
  }
  return nextDraft;
};

const FieldRow = ({
  field,
  draft,
  isPending,
  onChange,
}: {
  field: FormSettingField;
  draft: FormFieldDraft;
  isPending: boolean;
  onChange: (next: FormFieldDraft) => void;
}) => (
  <div className="border-border-subtle rounded-12r p-16x gap-16x bg-surface-default flex w-full flex-col border sm:flex-row sm:items-center sm:justify-between">
    <span className="heading-6 shrink-0">{field.label}</span>
    {field.alwaysRequired ? (
      <Badge color="success" size="sm" variant="filled">
        فعال
      </Badge>
    ) : (
      <div className="gap-12x sm:gap-16x flex w-full flex-col sm:w-auto sm:flex-row sm:items-center">
        <Checkbox
          label="نمایش در فرم"
          value={draft.visible}
          isDisabled={isPending}
          onChange={(checked) =>
            onChange({
              ...draft,
              visible: checked,
            })
          }
        />
        <Checkbox
          label="الزام به تکمیل"
          value={draft.required}
          isDisabled={isPending}
          onChange={(checked) =>
            onChange({
              ...draft,
              required: checked,
            })
          }
        />
      </div>
    )}
  </div>
);

const FormFieldsPanel = ({
  formKey,
  enabled,
}: {
  formKey: FormSettingKey;
  enabled: boolean;
}) => {
  const { data, isLoading } = useApiQuery<{ data?: FormSettingData }>({
    url: GetApi.settingsForm.url(formKey),
    queryKey: GetApi.settingsForm.key(formKey),
    queryOptions: { enabled },
  });

  const fields = (data?.data?.fields ?? []).filter(
    (field) =>
      !(
        formKey === "customer" && CUSTOMER_FORM_EXCLUDED_FIELDS.has(field.field)
      ),
  );
  const [draftByField, setDraftByField] = useState<
    Record<string, FormFieldDraft>
  >({});

  useEffect(() => {
    const nextFields = (data?.data?.fields ?? []).filter(
      (field) =>
        !(
          formKey === "customer" &&
          CUSTOMER_FORM_EXCLUDED_FIELDS.has(field.field)
        ),
    );
    if (!nextFields.length) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDraftByField(buildDraft(nextFields));
  }, [data, formKey]);

  const { mutate: updateForm, isPending } = useApiMutation<
    unknown,
    UpdateFormSettingsBody
  >({
    url: GetApi.settingsForm.url(formKey),
    method: "PUT",
    successMessage: "تنظیمات فرم با موفقیت ذخیره شد",
    invalidateQueries: [GetApi.settingsForm.key(formKey)],
  });

  const handleFieldChange = (field: string, next: FormFieldDraft) => {
    setDraftByField((prev) => ({ ...prev, [field]: next }));
  };

  const editableFields = fields.filter((field) => !field.alwaysRequired);

  const isDirty = editableFields.some((field) => {
    const draft = draftByField[field.field];
    if (!draft) return false;
    return draft.visible !== field.visible || draft.required !== field.required;
  });

  const handleSave = () => {
    updateForm({
      fields: editableFields.map((field) => {
        const draft = draftByField[field.field] ?? {
          visible: field.visible,
          required: field.required,
        };
        return {
          field: field.field,
          visible: draft.visible,
          required: draft.required,
        };
      }),
    });
  };

  if (isLoading)
    return <LoadingSpinner fullPage={false} className="min-h-60 w-full" />;

  if (!fields.length) {
    return (
      <p className="body-base text-font-neutral">
        فیلدی برای تنظیم این فرم وجود ندارد.
      </p>
    );
  }

  return (
    <div className="gap-16x flex w-full flex-col">
      <div className="gap-12x flex w-full flex-col">
        {fields.map((field) => {
          const draft = draftByField[field.field] ?? {
            visible: field.visible,
            required: field.required,
          };
          return (
            <FieldRow
              key={field.field}
              field={field}
              draft={draft}
              isPending={isPending}
              onChange={(next) => handleFieldChange(field.field, next)}
            />
          );
        })}
      </div>
      <div className="flex w-full justify-end">
        <Button
          type="button"
          className="w-full sm:w-auto"
          isPending={isPending}
          isDisabled={!isDirty || isPending}
          onPress={handleSave}
        >
          ذخیره تنظیمات
        </Button>
      </div>
    </div>
  );
};

const FormSettings = ({ enabled = true }: Props) => {
  const [selectedForm, setSelectedForm] = useState<Key>("customer");

  const selectedKey = isFormSettingKey(String(selectedForm))
    ? String(selectedForm)
    : "customer";

  return (
    <div className="gap-16x grid min-w-0">
      <div className="gap-8x flex min-w-0 flex-col">
        <h2 className="heading-b6">تنظیمات فرم‌ها</h2>
        <p className="body-base">
          در این بخش می‌توانید مشخص کنید هنگام ثبت یا ویرایش اطلاعات در بخش‌های
          مختلف پلتفرم، کدام فیلدها نمایش داده شوند و کدام‌ها اجباری باشند.
        </p>
      </div>

      <RFilledTabs
        ariaLabel="فرم‌های قابل تنظیم"
        value={selectedKey}
        onSelectChange={setSelectedForm}
        tabListClassName="w-full xl:max-w-55 xl:shrink-0 flex flex-row items-center gap-8x p-8x rounded-8r xl:flex-col"
        tabClassName="rounded-8r px-16x py-8x w-full flex-1 xl:flex-none justify-center text-center [&>span]:w-full [&>span]:items-center [&>span]:text-center"
        className="gap-16x flex w-full flex-col xl:flex-row xl:items-start"
        tabPanelClassName="gap-16x flex min-w-0 w-full flex-1 flex-col"
        items={FORM_TABS.map((tab) => ({
          id: tab.id,
          label: tab.label,
          render: (
            <FormFieldsPanel
              formKey={tab.id}
              enabled={enabled && selectedKey === tab.id}
            />
          ),
        }))}
      />
    </div>
  );
};

export default FormSettings;
