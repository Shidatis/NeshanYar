import BaseIcon from "../base-icon";
import type { SvgIcon } from '../icon.types';

export default function SvgIcon(props:SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 24 24" {...props}>
      <path d="M5 14.999h1.394c.786 0 1.18 0 1.511.177.332.178.55.505.986 1.159l.16.24c.422.634.633.95.92.934.286-.018.459-.357.803-1.037l1.966-3.877c.359-.706.538-1.06.831-1.071.293-.012.5.326.914 1.001l.637 1.04c.43.701.644 1.051.985 1.243.342.19.752.19 1.573.19H19" strokeWidth="1.5" strokeLinecap="round" stroke="CurrentColor"/><path d="M22 12c0 4.714 0 7.071-1.465 8.535C19.072 22 16.714 22 12 22s-7.071 0-8.536-1.465C2 19.072 2 16.714 2 12s0-7.071 1.464-8.536C4.93 2 7.286 2 12 2c4.714 0 7.071 0 8.535 1.464.974.974 1.3 2.343 1.41 4.536" strokeWidth="1.5" strokeLinecap="round" stroke="CurrentColor"/>
    </BaseIcon>
  );
}