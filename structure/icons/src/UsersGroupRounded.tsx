import BaseIcon from "../base-icon";
import type { SvgIcon } from "../icon.types";

export default function SvgIcon(props: SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 32 32" {...props}>
      <circle
        cx="12"
        cy="8"
        r="5.333"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M20 12a4 4 0 0 0 0-8M7.852 27.446A15.31 15.31 0 0 0 12 28c5.154 0 9.333-2.388 9.333-5.333 0-2.946-4.178-5.334-9.333-5.334s-9.334 2.388-9.334 5.334c0 .46.103.907.295 1.333M24 18.667c2.339.513 4 1.811 4 3.333 0 1.372-1.352 2.564-3.333 3.16"
        strokeWidth="1.5"
        strokeLinecap="round"
        stroke="currentColor"
      />
    </BaseIcon>
  );
}
