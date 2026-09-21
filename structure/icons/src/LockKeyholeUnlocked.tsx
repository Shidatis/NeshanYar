import BaseIcon from "../base-icon";
import type { SvgIcon } from '../icon.types';

export default function SvgIcon(props:SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 16 16" {...props}>
      <g clipPath="url(#a)" stroke="currentColor"><circle cx="8" cy="10.667" r="1.333"/><path d="M7.333 14.667h-2c-1.885 0-2.828 0-3.414-.586-.586-.586-.586-1.529-.586-3.414 0-1.886 0-2.829.586-3.415.586-.585 1.529-.585 3.414-.585h5.334c1.885 0 2.828 0 3.414.585.586.586.586 1.529.586 3.415 0 1.885 0 2.828-.586 3.414-.586.586-1.529.586-3.414.586H10" strokeLinecap="round"/><path d="M4 6.667V5.333c0-.227.019-.45.055-.666m7.819-.334a4.002 4.002 0 0 0-6.855-1.666" strokeWidth="1.5" strokeLinecap="round"/></g><defs><clipPath id="a"><path fill="#fff" d="M0 0h16v16H0z"/></clipPath></defs>
    </BaseIcon>
  );
}