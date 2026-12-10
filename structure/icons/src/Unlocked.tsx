import BaseIcon from "../base-icon";
import type { SvgIcon } from '../icon.types';

export default function SvgIcon(props:SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 24 24" {...props}>
      <path d="m7 11.25-1.45-3.1A5.15 5.15 0 0 1 14.9 3.8l1.6 3.45-2.05.95-1.6-3.45A2.9 2.9 0 0 0 7.58 7.2l1.88 4.05"/><rect x="5.6" y="11.25" width="12.8" height="12.35" rx="1.7"/><path d="M11.5 16.9a1.4 1.4 0 1 1 1 0l.75 3.05a.35.35 0 0 1-.34.43h-1.82a.35.35 0 0 1-.34-.43zm5.75-13.5v1.85m1.15.35 1.5-1.5m-.8 2.65h1.55"/>
    </BaseIcon>
  );
}