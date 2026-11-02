import BaseIcon from "../base-icon";
import type { SvgIcon } from '../icon.types';

export default function SvgIcon(props:SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 32 32" {...props}>
      <path d="M18.666 28.947a9.333 9.333 0 0 1-12-8.947v-4.083a5.25 5.25 0 0 1 5.25-5.25h8.167c2.9 0 5.25 2.35 5.25 5.25V20a9.303 9.303 0 0 1-2.666 6.532" strokeWidth="1.5" strokeLinecap="round" stroke="#1C274C"/><path d="M10.75 10a.75.75 0 0 0-1.5 0h1.5Zm-.363-3.75a.75.75 0 0 0 1.247.834l-.624-.417-.623-.418ZM22 11.332h.75V10h-1.5v1.333H22ZM10 10h-.75v1.333h1.5V10H10Zm12 0h.75A6.75 6.75 0 0 0 16 3.25v1.5c2.9 0 5.25 2.35 5.25 5.25H22Zm-6-6v-.75a6.744 6.744 0 0 0-5.613 3l.623.417.624.417A5.244 5.244 0 0 1 16 4.75V4Z" fill="#1C274C"/><path d="M25.333 18.667h4m-22.666 0h-4m16.666-14 3.333-2m-10 2-3.333-2M24.667 25.6l2.667 1.067m-2.667-14.934 2.667-1.067M7.333 25.6l-2.666 1.067m2.666-14.934-2.666-1.067M16 28.667V20" strokeWidth="1.5" strokeLinecap="round" stroke="#1C274C"/>
    </BaseIcon>
  );
}