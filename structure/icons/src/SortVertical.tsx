import BaseIcon from "../base-icon";
import type { SvgIcon } from "../icon.types";

export default function SvgIcon(props: SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 24 24" {...props}>
      <path
        d="M12 10.125 16 6l4 4.125M16 6v7m0 5v-2M4 13.875 8 18l4-4.125M8 18v-7m0-5v2"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="currntColor"
      />
    </BaseIcon>
  );
}
