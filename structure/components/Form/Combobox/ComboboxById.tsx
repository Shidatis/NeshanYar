import { Key } from "react-aria-components";
import Combobox, { ComboOption } from "./Combobox";

type ComboboxByIdProps = Omit<
  React.ComponentProps<typeof Combobox>,
  "value" | "onChange"
> & {
  value?: Key | null;
  onChange: (value: Key | null) => void;
};

const ComboboxById = ({
  value,
  onChange,
  items = [],
  ...rest
}: ComboboxByIdProps) => {
  const selected =
    value != null && value !== ""
      ? (items.find((item) => String(item.id) === String(value)) ?? null)
      : null;

  return (
    <Combobox
      {...rest}
      items={items}
      value={selected}
      onChange={(item: ComboOption | null) => onChange(item?.id ?? null)}
    />
  );
};

export default ComboboxById;
