import BaseIcon from "../base-icon";
import type { SvgIcon } from "../icon.types";

export default function SvgIcon(props: SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 24 24" {...props}>
      <path
        d="m20 19 .53.53a.75.75 0 0 0 0-1.06L20 19ZM8 4.25a.75.75 0 0 0 0 1.5v-1.5Zm10.53 12.22a.75.75 0 1 0-1.06 1.06L18 17l.53-.53Zm-1.06 4a.75.75 0 1 0 1.06 1.06L18 21l-.53-.53Zm-3.72-2.22a.75.75 0 0 0 0 1.5v-1.5ZM10 19.75a.75.75 0 0 0 0-1.5v1.5Zm1-14a.75.75 0 0 0 0-1.5v1.5Zm4-1.5a.75.75 0 0 0 0 1.5v-1.5ZM7.5 12v.75h9v-1.5h-9V12ZM20 19l.53-.53-2-2L18 17l-.53.53 2 2L20 19Zm0 0-.53-.53-2 2L18 21l.53.53 2-2L20 19Zm0-10.5h.75a4.25 4.25 0 0 0-4.25-4.25v1.5a2.75 2.75 0 0 1 2.75 2.75H20ZM16.5 12v.75a4.25 4.25 0 0 0 4.25-4.25h-1.5a2.75 2.75 0 0 1-2.75 2.75V12ZM4 15.5h.75a2.75 2.75 0 0 1 2.75-2.75v-1.5a4.25 4.25 0 0 0-4.25 4.25H4ZM7.5 19v-.75a2.75 2.75 0 0 1-2.75-2.75h-1.5a4.25 4.25 0 0 0 4.25 4.25V19ZM20 19v-.75h-6.25v1.5H20V19Zm-10 0v-.75H7.5v1.5H10V19Zm1-14v-.75H8v1.5h3V5Zm5.5 0v-.75H15v1.5h1.5V5Z"
        fill="currentColor"
      />
      <circle cx="6" cy="5" r="2" stroke="currentColor" strokeWidth="1.5" />
    </BaseIcon>
  );
}
