import BaseIcon from "../base-icon";
import type { SvgIcon } from '../icon.types';

export default function SvgIcon(props:SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 24 24" {...props}>
      <path d="m9.5 17-5-5 5-5m-5 5H11m3.5 0c1.667 0 5 1 5 5" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
    </BaseIcon>
  );
}