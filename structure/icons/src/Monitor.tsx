import BaseIcon from "../base-icon";
import type { SvgIcon } from "../icon.types";

export default function SvgIcon(props: SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 32 32" {...props}>
      <path
        d="M10.286 28.571H19.714M15 22.857V28.571M4.286 1.143H25.143C26.722 1.143 28 2.421 28 4V18.286C28 19.865 26.722 21.143 25.143 21.143H4.286C2.707 21.143 1.429 19.865 1.429 18.286V4C1.429 2.421 2.707 1.143 4.286 1.143Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </BaseIcon>
  );
}
