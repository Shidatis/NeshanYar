import BaseIcon from "../base-icon";
import type { SvgIcon } from "../icon.types";

export default function SvgIcon(props: SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 28 28" {...props}>
      <path
        d="M11.813 10.354a2.188 2.188 0 1 1 3.3 1.884c-.555.328-1.113.826-1.113 1.47v1.459"
        strokeWidth="1.5"
        strokeLinecap="round"
        stroke="currentColor"
      />
      <circle cx="14" cy="18.667" r="1.167" fill="currentColor" />
      <path
        d="M8.167 3.894A11.613 11.613 0 0 1 14 2.334c6.443 0 11.667 5.223 11.667 11.666 0 6.443-5.224 11.667-11.667 11.667S2.333 20.443 2.333 14c0-2.125.569-4.117 1.561-5.833"
        strokeWidth="1.5"
        strokeLinecap="round"
        stroke="currentColor"
      />
    </BaseIcon>
  );
}
