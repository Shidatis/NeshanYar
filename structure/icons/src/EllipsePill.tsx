import BaseIcon from "../base-icon";
import type { SvgIcon } from '../icon.types';

export default function SvgIcon(props:SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 24 14" {...props}>
      <path d="M24 7c0 3.866-5.373 7-12 7S0 10.866 0 7s5.373-7 12-7 12 3.134 12 7Z"/>
    </BaseIcon>
  );
}