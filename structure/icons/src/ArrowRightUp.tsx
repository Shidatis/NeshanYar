import BaseIcon from "../base-icon";
import type { SvgIcon } from '../icon.types';

export default function SvgIcon(props:SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 20 20" {...props}>
      <path d="M15 12.5V5H7.5M15 5l-5.417 5.417M5 15l2.083-2.083" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke="#F8F8F8"/>
    </BaseIcon>
  );
}