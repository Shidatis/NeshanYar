import BaseIcon from "../base-icon";
import type { SvgIcon } from "../icon.types";

export default function SvgIcon(props: SvgIcon) {
  return (
    <BaseIcon {...props}>
      <path
        d="M15.713 16.773 7.227 8.288a.755.755 0 0 1 0-1.061.756.756 0 0 1 1.061 0l8.485 8.485c.29.29.29.771 0 1.061-.29.29-.77.29-1.06 0Z"
        fill="currentColor"
      />
      <path
        d="M7.227 16.773a.755.755 0 0 1 0-1.06l8.485-8.486c.29-.29.77-.29 1.06 0 .29.29.29.77 0 1.06l-8.485 8.486c-.29.29-.77.29-1.06 0Z"
        fill="currentColor"
      />
    </BaseIcon>
  );
}
