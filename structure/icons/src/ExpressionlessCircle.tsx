import BaseIcon from "../base-icon";
import type { SvgIcon } from "../icon.types";

export default function SvgIcon(props: SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 28 28" {...props}>
      <path
        d="M10.5 18.667h7"
        strokeWidth="1.5"
        strokeLinecap="round"
        stroke="currentColor"
      />
      <path
        d="M18.667 12.25c0 .966-.523 1.75-1.167 1.75s-1.167-.784-1.167-1.75.523-1.75 1.167-1.75 1.167.784 1.167 1.75Z"
        fill="currentColor"
      />
      <ellipse cx="10.5" cy="12.25" rx="1.167" ry="1.75" fill="currentColor" />
      <path
        d="M8.167 3.894A11.613 11.613 0 0 1 14 2.334c6.443 0 11.667 5.223 11.667 11.666 0 6.443-5.224 11.667-11.667 11.667S2.333 20.443 2.333 14c0-2.125.569-4.117 1.561-5.833"
        strokeWidth="1.5"
        strokeLinecap="round"
        stroke="currentColor"
      />
    </BaseIcon>
  );
}
