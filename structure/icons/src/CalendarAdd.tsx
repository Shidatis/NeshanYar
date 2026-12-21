import BaseIcon from "../base-icon";
import type { SvgIcon } from '../icon.types';

export default function SvgIcon(props:SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 32 32" {...props}>
      <path d="M24 21.333h-2.667m0 0h-2.666m2.666 0v-2.666m0 2.666V24M9.334 5.333v-2m13.332 2v-2m6 8.667H14.333m-6.5 0H2.666m16 17.333h-5.333c-5.028 0-7.542 0-9.104-1.562-1.563-1.562-1.563-4.076-1.563-9.104V16c0-5.028 0-7.542 1.563-9.105 1.562-1.562 4.076-1.562 9.104-1.562h5.333c5.029 0 7.543 0 9.105 1.562 1.562 1.563 1.562 4.077 1.562 9.105v2.667c0 5.028 0 7.542-1.562 9.104-.87.871-2.038 1.256-3.771 1.427" strokeWidth="1.5" strokeLinecap="round" stroke="#1C274C"/>
    </BaseIcon>
  );
}