import BaseIcon from "../base-icon";
import type { SvgIcon } from '../icon.types';

export default function SvgIcon(props:SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 24 24" {...props}>
      <path d="M10 22c-3.771 0-5.657 0-6.828-1.172C2 19.657 2 17.771 2 14m8-12C6.229 2 4.343 2 3.172 3.172A3.021 3.021 0 0 0 2.585 4M2 10c0-.735 0-1.4.009-2M14 2c3.771 0 5.657 0 6.828 1.172C22 4.343 22 6.229 22 10m-8 12c3.771 0 5.657 0 6.828-1.172a3.02 3.02 0 0 0 .587-.828M22 14c0 .736 0 1.4-.009 2" strokeWidth="1.5" strokeLinecap="round" stroke="#F8F8F8"/>
    </BaseIcon>
  );
}