import BaseIcon from "../base-icon";
import type { SvgIcon } from '../icon.types';

export default function SvgIcon(props:SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 24 24" {...props}>
      <path d="M14 12a6 6 0 1 1-6-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/><path d="M10 12a6 6 0 0 1 6-6m0 12a6 6 0 0 0 5-9.318" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </BaseIcon>
  );
}