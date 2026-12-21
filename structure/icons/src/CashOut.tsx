import BaseIcon from "../base-icon";
import type { SvgIcon } from "../icon.types";

export default function SvgIcon(props: SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 24 24" {...props}>
      <path
        d="M5.889 3.75a.75.75 0 0 0 0-1.5v1.5ZM10 2.25a.75.75 0 0 0 0 1.5v-1.5Zm8.111.75v.75c1.71 0 3.139 1.44 3.139 3.27h1.5c0-2.61-2.054-4.77-4.639-4.77V3ZM5.89 3v-.75c-2.585 0-4.639 2.16-4.639 4.77h1.5c0-1.83 1.429-3.27 3.139-3.27V3ZM22 7.02h-.75c0 1.667-1.19 3.016-2.693 3.238l.11.742.11.742c2.265-.335 3.973-2.338 3.973-4.722H22ZM5.333 11l.11-.742C3.94 10.036 2.75 8.688 2.75 7.02h-1.5c0 2.384 1.708 4.387 3.974 4.722l.11-.742ZM10 3v.75h8.111v-1.5H10V3Z"
        fill="currentColor"
      />
      <path
        d="M12 9v5m-2-2.333L12 14l2-2.333"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="currentColor"
      />
      <path
        d="M9 20h6c1.886 0 2.828 0 3.414-.586C19 18.828 19 17.886 19 16v-6c0-1.886 0-2.828-.586-3.414C17.828 6 16.886 6 15 6H9c-1.886 0-2.828 0-3.414.586C5 7.172 5 8.114 5 10v6c0 1.886 0 2.828.586 3.414C6.172 20 7.114 20 9 20Z"
        strokeWidth="1.5"
        stroke="currentColor"
      />
      <path
        d="M5 17h8m6 0h-2"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="currentColor"
      />
    </BaseIcon>
  );
}
