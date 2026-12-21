import BaseIcon from "../base-icon";
import type { SvgIcon } from '../icon.types';

export default function SvgIcon(props:SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 24 24" {...props}>
      <path d="m12 0 12 9.167L19.416 24H4.584L0 9.167 12 0Z"/>
    </BaseIcon>
  );
}