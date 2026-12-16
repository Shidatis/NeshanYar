import BaseIcon from "../base-icon";
import type { SvgIcon } from "../icon.types";

export default function SvgIcon(props: SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 24 24" {...props}>
      <path
        d="m10.503 5.017-.536-1.36c-.346-.876-1.588-.876-1.934 0l-1.072 2.72a1.04 1.04 0 0 1-.585.585L3.658 8.033c-.877.346-.877 1.588 0 1.934l2.718 1.072c.268.105.48.317.585.585l1.072 2.718c.346.877 1.588.877 1.934 0l1.072-2.718c.105-.268.317-.48.585-.585l2.718-1.072c.877-.346.877-1.588 0-1.934l-1.359-.536"
        strokeWidth="1.5"
        strokeLinecap="round"
        stroke="currentColor"
      />
      <path
        d="m15.378 15.688-2.03.8a.55.55 0 0 0 0 1.024l2.03.8a.55.55 0 0 1 .31.31l.8 2.03a.55.55 0 0 0 1.024 0l.8-2.03a.55.55 0 0 1 .31-.31l2.03-.8a.55.55 0 0 0 0-1.024l-2.03-.8a.55.55 0 0 1-.31-.31l-.8-2.03a.55.55 0 0 0-1.024 0l-.8 2.03a.55.55 0 0 1-.31.31Z"
        strokeWidth="1.5"
        stroke="currentColor"
      />
    </BaseIcon>
  );
}
