import BaseIcon from "../base-icon";
import type { SvgIcon } from "../icon.types";

/** Temporary smiley icon; replace with the design asset. */
export default function SvgIcon(props: SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 24 24" {...props}>
      <path
        d="M8 14s1.5 2 4 2 4-2 4-2M9 9.5h.01M15 9.5h.01M22 12c0 5.523-4.477 10-10 10S2 17.523 2 12 6.477 2 12 2s10 4.477 10 10Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </BaseIcon>
  );
}
