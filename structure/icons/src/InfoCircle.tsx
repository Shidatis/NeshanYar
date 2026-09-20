import BaseIcon from "../base-icon";
import type { SvgIcon } from '../icon.types';

export default function SvgIcon(props:SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 32 32" {...props}>
      <path d="M16 22.667v-8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/><circle cx="1.333" cy="1.333" r="1.333" transform="matrix(1 0 0 -1 14.667 12)" fill="currentColor"/><path d="M9.333 4.45A13.272 13.272 0 0 1 16 2.667c7.364 0 13.333 5.97 13.333 13.333 0 7.364-5.97 13.333-13.333 13.333-7.364 0-13.333-5.97-13.333-13.333 0-2.429.649-4.706 1.784-6.667" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </BaseIcon>
  );
}