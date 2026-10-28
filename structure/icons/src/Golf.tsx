import BaseIcon from "../base-icon";
import type { SvgIcon } from '../icon.types';

export default function SvgIcon(props:SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 32 32" {...props}>
      <path d="M22.638 28.715c-1.955.393-4.221.618-6.638.618-7.364 0-13.334-2.089-13.334-4.666C2.666 22.089 8.636 20 16 20s13.333 2.09 13.333 4.667c0 .73-.479 1.42-1.333 2.036M16 24V2.667m0 2 7.23 3.614c2.081 1.041 3.122 1.562 3.122 2.386 0 .824-1.04 1.344-3.122 2.385L16 16.667" strokeWidth="1.5" strokeLinecap="round" stroke="#1C274C"/>
    </BaseIcon>
  );
}