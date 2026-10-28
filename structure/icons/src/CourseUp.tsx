import BaseIcon from "../base-icon";
import type { SvgIcon } from '../icon.types';

export default function SvgIcon(props:SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 32 32" {...props}>
      <path d="M21.89 9.333h7.443v7.395m0-7.395-6 6m-3.84 3.78c-1.33 1.322-1.995 1.983-2.82 1.983-.825 0-1.49-.661-2.82-1.984l-.319-.317c-1.33-1.324-1.996-1.986-2.822-1.985-.825 0-1.49.662-2.82 1.987L2.665 24" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke="#1C274C"/>
    </BaseIcon>
  );
}