import BaseIcon from "../base-icon";
import type { SvgIcon } from '../icon.types';

export default function SvgIcon(props:SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 24 20" {...props}>
      <path d="m9.417 13.181-.397 5.584c.568 0 .814-.244 1.11-.537l2.662-2.545 5.518 4.041c1.012.564 1.725.267 1.998-.93L23.93 1.82h.001c.321-1.497-.54-2.082-1.527-1.715L1.114 8.257c-1.453.564-1.43 1.374-.247 1.741l5.443 1.693 12.643-7.91c.595-.395 1.136-.177.691.217L9.417 13.181Z" fill="#2563EB"/>
    </BaseIcon>
  );
}