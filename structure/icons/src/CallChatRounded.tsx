import BaseIcon from "../base-icon";
import type { SvgIcon } from "../icon.types";

export default function SvgIcon(props: SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 24 24" {...props}>
      <path
        d="M22 7a5 5 0 0 1-7.226 4.478.817.817 0 0 0-.574-.067l-1.113.298a.65.65 0 0 1-.796-.796l.298-1.113a.817.817 0 0 0-.067-.574A5 5 0 1 1 22 7Z"
        strokeWidth="1.5"
        stroke="currentColor"
      />
      <path
        d="M2.007 9.933c-.073 1.908.41 5.149 3.66 8.4A14.156 14.156 0 0 0 8 20.232M3.538 6.937c1.393-1.393 3.615-1.206 4.5.38l.649 1.162c.585 1.05.35 2.426-.572 3.349 0 0-1.12 1.119.91 3.148 2.028 2.028 3.147.91 3.147.91.923-.923 2.3-1.158 3.349-.573l1.163.65c1.585.884 1.772 3.106.379 4.5-.837.836-1.863 1.488-2.996 1.53A9.79 9.79 0 0 1 11 21.611"
        strokeWidth="1.5"
        strokeLinecap="round"
        stroke="currentColor"
      />
    </BaseIcon>
  );
}
