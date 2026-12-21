import BaseIcon from "../base-icon";
import type { SvgIcon } from "../icon.types";

export default function SvgIcon(props: SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 32 32" {...props}>
      <path
        d="M8.412 12C11.46 6.667 13.291 4 16 4c3.081 0 5.027 3.45 8.918 10.349l.485.86C28.636 20.942 30.253 23.808 28.792 25.904 27.33 28 23.715 28 16.485 28h-.97C8.285 28 4.67 28 3.208 25.904 1.94 24.085 2.991 21.685 5.405 17.333"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M16 10.667v6.666"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="16" cy="21.333" r="1.333" fill="currentColor" stroke="none" />
    </BaseIcon>
  );
}
