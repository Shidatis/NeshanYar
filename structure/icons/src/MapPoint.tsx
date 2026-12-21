import BaseIcon from "../base-icon";
import type { SvgIcon } from '../icon.types';

export default function SvgIcon(props:SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 20 20" {...props}>
      <path d="M10.417 5.868a2.5 2.5 0 1 0 2.049 2.049" stroke="currentColor" strokeLinecap="round"/><path d="M4.166 12.68c-.54-1.378-.833-2.846-.833-4.227 0-3.748 2.985-6.786 6.667-6.786s6.666 3.038 6.666 6.786c0 3.718-2.127 8.057-5.447 9.609a2.875 2.875 0 0 1-2.438 0c-1.06-.496-2-1.276-2.786-2.229" stroke="currentColor" strokeLinecap="round"/>
    </BaseIcon>
  );
}