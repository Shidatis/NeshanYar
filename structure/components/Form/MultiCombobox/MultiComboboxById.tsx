import type { ComponentProps } from "react";
import type { Key } from "react-aria";
import MultiCombobox from "./MultiCombobox";

type MultiComboboxByIdProps = Omit<
  ComponentProps<typeof MultiCombobox>,
  "value" | "onChange"
> & {
  value?: Key[] | null;
  onChange: (value: Key[]) => void;
};

export default function MultiComboboxById({
  value,
  onChange,
  items = [],
  ...rest
}: MultiComboboxByIdProps) {
  const optionsById = new Map(items.map((item) => [String(item.id), item]));
  const selected = (value ?? []).map(
    (id) => optionsById.get(String(id)) ?? { id, label: String(id) },
  );

  return (
    <MultiCombobox
      {...rest}
      items={items}
      value={selected}
      onChange={(options) => onChange(options.map((option) => option.id))}
    />
  );
}
