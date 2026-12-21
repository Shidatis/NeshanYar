import BaseIcon from "../base-icon";
import type { SvgIcon } from "../icon.types";

/** Temporary hand icon for empty states; replace with the design asset. */
export default function SvgIcon(props: SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 24 24" {...props}>
      <path
        d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11m0-1.5v-6a1.5 1.5 0 0 1 3 0V11m0-5.5a1.5 1.5 0 0 1 3 0V12m0-3.5a1.5 1.5 0 0 1 3 0V15a7 7 0 0 1-7 7h-1.2a6 6 0 0 1-4.6-2.15L3.6 15.9a1.6 1.6 0 0 1 2.3-2.2L8 15.5M3.5 6.5C4 5 5 4 6.5 3.5M2 9c.5-3 3-6 6-7"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </BaseIcon>
  );
}
