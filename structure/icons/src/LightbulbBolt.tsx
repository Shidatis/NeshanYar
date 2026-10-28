import BaseIcon from "../base-icon";
import type { SvgIcon } from '../icon.types';

export default function SvgIcon(props:SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 32 32" {...props}>
      <path d="M19.333 26h-6.666m6.666 0c0-.951 0-1.427.051-1.743.164-1.018.192-1.082.842-1.883.2-.248.948-.917 2.442-2.255A9.975 9.975 0 0 0 26 12.667c0-1.17-.2-2.291-.569-3.334M19.333 26c0 1.246 0 1.87-.268 2.333a2 2 0 0 1-.732.732c-.464.268-1.087.268-2.333.268-1.246 0-1.87 0-2.333-.268a2 2 0 0 1-.732-.732c-.268-.464-.268-1.087-.268-2.333m0 0c0-.951 0-1.427-.051-1.743-.164-1.018-.192-1.082-.842-1.883-.2-.248-.948-.917-2.442-2.255A9.975 9.975 0 0 1 6 12.667c0-5.523 4.477-10 10-10 1.818 0 3.523.485 4.992 1.333" strokeWidth="1.5" strokeLinecap="round" stroke="#1C274C"/><path d="m17.048 11.333-2.858 4h4l-2.857 4" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke="#1C274C"/>
    </BaseIcon>
  );
}