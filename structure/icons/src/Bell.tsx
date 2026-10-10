import BaseIcon from "../base-icon";
import type { SvgIcon } from "../icon.types";

export default function SvgIcon(props: SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 20 20" {...props}>
      <path
        d="M7.5 2.228A5.833 5.833 0 0 1 15.833 7.5v.587c0 .704.209 1.392.6 1.978l.957 1.436a2.31 2.31 0 0 1-1.314 3.509 23.09 23.09 0 0 1-12.152 0 2.31 2.31 0 0 1-1.313-3.51l.957-1.436a3.57 3.57 0 0 0 .599-1.978V7.5c0-.895.201-1.742.561-2.5M6.25 15.833c.546 1.457 2.019 2.5 3.75 2.5.204 0 .404-.014.6-.042m3.15-2.458a3.748 3.748 0 0 1-1.085 1.533"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </BaseIcon>
  );
}
