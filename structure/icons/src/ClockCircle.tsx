import BaseIcon from "../base-icon";
import type { SvgIcon } from "../icon.types";

export default function SvgIcon(props: SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 32 32" {...props}>
      <path
        d="M16 10.667V16l3.333 3.333"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="currentColor"
      />
      <path
        d="M9.333 4.45A13.272 13.272 0 0 1 16 2.667c7.364 0 13.333 5.97 13.333 13.333 0 7.364-5.97 13.333-13.333 13.333-7.364 0-13.333-5.97-13.333-13.333 0-2.429.649-4.706 1.784-6.667"
        strokeWidth="1.5"
        strokeLinecap="round"
        stroke="currentColor"
      />
    </BaseIcon>
  );
}
