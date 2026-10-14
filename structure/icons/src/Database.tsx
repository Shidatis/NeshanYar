import BaseIcon from "../base-icon";
import type { SvgIcon } from '../icon.types';

export default function SvgIcon(props:SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 14 14" {...props}>
      <path d="M2.333 10.5v-7M11.667 7v3.5" stroke="currentColor" strokeLinecap="round"/><path d="M7 5.833c2.577 0 4.667-1.045 4.667-2.334 0-1.288-2.09-2.333-4.667-2.333S2.333 2.211 2.333 3.499c0 1.289 2.09 2.334 4.667 2.334Z" stroke="currentColor"/><path d="M11.667 7c0 1.289-2.09 2.333-4.667 2.333S2.333 8.29 2.333 7" stroke="currentColor" strokeLinecap="round"/><path d="M11.667 10.5c0 1.289-2.09 2.333-4.667 2.333S2.333 11.79 2.333 10.5" stroke="currentColor"/>
    </BaseIcon>
  );
}