import BaseIcon from "../base-icon";
import type { SvgIcon } from "../icon.types";

export default function SvgIcon(props: SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 32 32" {...props}>
      <path
        d="M28 8V4.673A.901.901 0 0 0 26.5 4c-.855.76-2.145.76-3 0a2.258 2.258 0 0 0-3 0c-.855.76-2.145.76-3 0a2.258 2.258 0 0 0-3 0c-.855.76-2.145.76-3 0a2.258 2.258 0 0 0-3 0c-.855.76-2.145.76-3 0a.901.901 0 0 0-1.5.673v13.993m24-5.333v13.993a.901.901 0 0 1-1.5.674 2.258 2.258 0 0 0-3 0c-.855.76-2.145.76-3 0a2.258 2.258 0 0 0-3 0c-.855.76-2.145.76-3 0a2.258 2.258 0 0 0-3 0c-.855.76-2.145.76-3 0a2.258 2.258 0 0 0-3 0 .901.901 0 0 1-1.5-.674V24m6-3.333h5.333m4 0H22M22 16h-5.333m-4 0H10m0-4.667h12"
        strokeWidth="1.5"
        strokeLinecap="round"
        stroke="currentColor"
      />
    </BaseIcon>
  );
}
