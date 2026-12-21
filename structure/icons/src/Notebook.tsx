import BaseIcon from "../base-icon";
import type { SvgIcon } from "../icon.types";

/** Temporary open-notebook icon; replace with the design asset. */
export default function SvgIcon(props: SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 24 24" {...props}>
      <path
        d="M12 6.5v14m0-14C10.5 5 8.5 4 5 4H3v14h2c3.5 0 5.5 1 7 2.5m0-14C13.5 5 15.5 4 19 4h2v14h-2c-3.5 0-5.5 1-7 2.5M6 8h3M6 11h3M15 8h3M15 11h3"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </BaseIcon>
  );
}
