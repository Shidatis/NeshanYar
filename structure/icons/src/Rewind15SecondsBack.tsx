import BaseIcon from "../base-icon";
import type { SvgIcon } from '../icon.types';

export default function SvgIcon(props:SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 24 24" {...props}>
      <path d="M16.5 8.5h-2.64a.5.5 0 0 0-.474.342l-.667 2a.5.5 0 0 0 .475.658H14.5a2 2 0 1 1 0 4h-2" strokeWidth="1.5" strokeLinecap="round" stroke="#F8F8F8"/><path d="m7.5 10.5 2.5-2v7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke="#F8F8F8"/><path d="M14 4.5 12 2c5.523 0 10 4.477 10 10s-4.477 10-10 10a9.985 9.985 0 0 1-8-3.999M8 2.832A10.017 10.017 0 0 0 5 4.86 9.97 9.97 0 0 0 2 12c0 .685.069 1.354.2 2" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke="#F8F8F8"/>
    </BaseIcon>
  );
}