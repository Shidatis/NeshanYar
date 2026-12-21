import BaseIcon from "../base-icon";
import type { SvgIcon } from '../icon.types';

export default function SvgIcon(props:SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 16 16" {...props}>
      <g clipPath="url(#a)"><path d="m9.574 2.72.617-.619A2.622 2.622 0 1 1 13.9 5.81l-.618.618M9.574 2.719s.077 1.313 1.235 2.472c1.159 1.159 2.472 1.236 2.472 1.236M9.574 2.719 8 4.293M5.667 6.626 3.893 8.4c-.385.385-.577.577-.743.79a4.37 4.37 0 0 0-.499.807c-.116.243-.202.5-.374 1.017l-.729 2.188-.178.534a.707.707 0 0 0 .894.894l.535-.178 2.187-.729c.517-.172.775-.258 1.017-.374a4.33 4.33 0 0 0 .808-.499c.212-.165.404-.358.79-.742L7.707 12l2.066-2.066 3.507-3.507M2.8 14.452l-1.251-1.25" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></g><defs><clipPath id="a"><path fill="#fff" d="M0 0h16v16H0z"/></clipPath></defs>
    </BaseIcon>
  );
}