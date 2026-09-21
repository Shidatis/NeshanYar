import BaseIcon from "../base-icon";
import type { SvgIcon } from '../icon.types';

export default function SvgIcon(props:SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 24 24" {...props}>
      <path d="M15 12H6m2-2-2 2 2 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M11.998 21.983c-1.553-.047-2.48-.22-3.121-.862C8.109 20.353 8.012 19.175 8 17m7.998 4.998c2.175-.012 3.353-.108 4.122-.877.878-.878.878-2.293.878-5.121V8c0-2.828 0-4.243-.878-5.121C19.24 2 17.827 2 14.998 2h-1c-2.828 0-4.242 0-5.121.879C8.109 3.647 8.012 4.825 8 7M3 9.5v5c0 2.357 0 3.535.732 4.268.732.732 1.911.732 4.268.732M3.732 5.232C4.464 4.5 5.643 4.5 8 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </BaseIcon>
  );
}