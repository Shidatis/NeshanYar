import BaseIcon from "../base-icon";
import type { SvgIcon } from "../icon.types";

/** Temporary party/congrats icon; replace with the design asset. */
export default function SvgIcon(props: SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 24 24" {...props}>
      <path
        d="M3.5 20.5 8.5 7l8.5 8.5-13.5 5ZM7 11l6 6M5.5 15.5l3 3M13 3.5c.8 1.2.8 2.5-.3 3.7M20.5 11c-1.2-.8-2.5-.8-3.7.3M16 3v.01M21 8v.01M17.5 6.5 19.5 4.5M20 2.5v.01"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </BaseIcon>
  );
}
