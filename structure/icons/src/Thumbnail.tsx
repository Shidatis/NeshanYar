import BaseIcon from "../base-icon";
import type { SvgIcon } from '../icon.types';

export default function SvgIcon(props:SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 9 22" {...props}>
      <path d="M8.682 6.124H5.476V15H4.174V6.124H.982V5.046h7.7v1.078Z" fill="#161616"/>
    </BaseIcon>
  );
}