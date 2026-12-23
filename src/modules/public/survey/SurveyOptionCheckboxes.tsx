"use client";

import { Controller, useFormContext } from "react-hook-form";
import Checkbox from "st/components/Form/Checkbox";

type SurveyOption = {
  id: string;
  label: string;
};

type SurveyOptionField = "activityField" | "referral";

const SurveyOptionCheckboxes = ({
  name,
  options,
}: {
  name: SurveyOptionField;
  options: SurveyOption[];
}) => {
  const { control, getValues } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => {
        const selected = Array.isArray(field.value) ? field.value : [];

        return (
          <div className="gap-4x grid grid-cols-2 sm:grid-cols-3">
            {options.map((option) => (
              <Checkbox
                key={option.id}
                label={option.label}
                value={selected.includes(option.id)}
                onChange={(checked) => {
                  const current = getValues(name);
                  const currentSelected = Array.isArray(current) ? current : [];

                  field.onChange(
                    checked
                      ? currentSelected.includes(option.id)
                        ? currentSelected
                        : [...currentSelected, option.id]
                      : currentSelected.filter((id) => id !== option.id),
                  );
                }}
              />
            ))}
          </div>
        );
      }}
    />
  );
};

export default SurveyOptionCheckboxes;
