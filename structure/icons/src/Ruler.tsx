import BaseIcon from "../base-icon";
import type { SvgIcon } from '../icon.types';

export default function SvgIcon(props:SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 24 24" {...props}>
      <path d="m19 12.232.955-.955C21.318 9.913 22 9.23 22 8.384s-.682-1.529-2.045-2.892l-1.447-1.447C17.145 2.682 16.463 2 15.616 2c-.848 0-1.53.682-2.893 2.045l-8.678 8.678C2.682 14.087 2 14.768 2 15.616c0 .847.682 1.529 2.045 2.892l1.447 1.447C6.855 21.318 7.537 22 8.384 22s1.53-.682 2.893-2.045L16.232 15M8.464 8.465 9.88 9.879m2.827-5.656 1.414 1.414m-9.899 7.07 1.414 1.414m.707-3.535 2.121 2.121m2.122-6.363 2.121 2.121" strokeWidth="1.5" strokeLinecap="round" stroke="currentColor"/>
    </BaseIcon>
  );
}