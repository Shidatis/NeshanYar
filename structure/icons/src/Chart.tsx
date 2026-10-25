import BaseIcon from "../base-icon";
import type { SvgIcon } from "../icon.types";

export default function SvgIcon(props: SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 32 32" {...props}>
      <path
        d="M29.333 29.333H2.667"
        strokeWidth="1.5"
        strokeLinecap="round"
        stroke="currentColor"
      />
      <path
        d="M28 29.333v-10a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v10"
        strokeWidth="1.5"
        stroke="currentColor"
      />
      <path
        d="M12 29.333V6.667c0-1.886 0-2.829.586-3.414.586-.586 1.528-.586 3.414-.586 1.886 0 2.828 0 3.414.586C20 3.838 20 4.78 20 6.667v0M20 12v17.333"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="currentColor"
      />
      <path
        d="M12 29.333V12.667a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8.666m0 8v-3"
        strokeWidth="1.5"
        strokeLinecap="round"
        stroke="currentColor"
      />
    </BaseIcon>
  );
}
