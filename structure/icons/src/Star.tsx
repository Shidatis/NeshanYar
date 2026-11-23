import BaseIcon from "../base-icon";
import type { SvgIcon } from '../icon.types';

export default function SvgIcon(props:SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 24 24" {...props}>
      <path d="m12 0 2.833 9.167H24l-7.416 5.666L19.416 24 12 18.334 4.584 24l2.832-9.167L0 9.167h9.167L12 0Z"/>
    </BaseIcon>
  );
}