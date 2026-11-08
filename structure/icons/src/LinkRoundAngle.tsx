import BaseIcon from "../base-icon";
import type { SvgIcon } from '../icon.types';

export default function SvgIcon(props:SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 24 24" {...props}>
      <g clipPath="url(#a)" strokeWidth="1.5" strokeLinecap="round" stroke="#F8F8F8"><path d="m12.792 15.8 1.43-1.432a6.076 6.076 0 0 0 0-8.59 6.067 6.067 0 0 0-8.583 0L2.778 8.643A6.076 6.076 0 0 0 6.732 19"/><path d="m11.208 8.2-1.43 1.432a6.076 6.076 0 0 0 0 8.59 6.067 6.067 0 0 0 8.583 0m2.861-2.864A6.076 6.076 0 0 0 17.268 5"/></g><defs><clipPath id="a"><path fill="#fff" d="M0 0h24v24H0z"/></clipPath></defs>
    </BaseIcon>
  );
}