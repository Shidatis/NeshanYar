import BaseIcon from "../base-icon";
import type { SvgIcon } from '../icon.types';

export default function SvgIcon(props:SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 24 24" {...props}>
      <path d="M22 7V6c0-1.886 0-2.828-.586-3.414C20.828 2 19.886 2 18 2h-2c-1.886 0-2.828 0-3.414.586C12 3.172 12 4.114 12 6v12c0 1.886 0 2.828.586 3.414C13.172 22 14.114 22 16 22h2c1.886 0 2.828 0 3.414-.586C22 20.828 22 19.886 22 18v-7m-10 1h2m-2-6h2m-2 12h2m-2-3h3m-3-6h3M2 6V5a3 3 0 0 1 6 0v1M2 6s1.125 1 3 1 3-1 3-1M2 6v4.546m0 3.776v.872c0 .622 0 .934.038 1.239a5 5 0 0 0 .25 1.057c.102.29.241.569.52 1.126l1.18 2.36.288.577a.809.809 0 0 0 1.448 0l.288-.577 1.18-2.36c.279-.557.418-.836.52-1.126a5 5 0 0 0 .25-1.057C8 16.128 8 15.816 8 15.193V6M6.012 20.976H3.988" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </BaseIcon>
  );
}
