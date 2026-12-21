import BaseIcon from "../base-icon";
import type { SvgIcon } from "../icon.types";

export default function SvgIcon(props: SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 24 24" {...props}>
      <path
        d="M10.125 12 6 8l4.125-4M6 8h7m5 0h-2m-2.125 12L18 16l-4.125-4M18 16h-7m-5 0h2"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="currentColor"
      />
    </BaseIcon>
  );
}
