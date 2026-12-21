import BaseIcon from "../base-icon";
import type { SvgIcon } from "../icon.types";

export default function SvgIcon(props: SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 24 24" {...props}>
      <path
        d="M12 4v10m-3-3 3 3 3-3"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 20a8 8 0 0 1-8-8m16 0a7.985 7.985 0 0 1-3 6.245"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </BaseIcon>
  );
}
