import BaseIcon from "../base-icon";
import type { SvgIcon } from "../icon.types";

export default function SvgIcon(props: SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 16 16" {...props}>
      <path
        d="M6.75 5.917a1.25 1.25 0 1 1 1.886 1.077c-.317.187-.636.471-.636.84v.833"
        stroke="currentColor"
        strokeLinecap="round"
      />
      <circle
        cx="8"
        cy="10.667"
        r=".5"
        className="fill-font-default stroke-font-default"
        strokeWidth=".333"
      />
      <path
        d="M14.667 8c0 3.142 0 4.714-.977 5.69-.976.976-2.547.976-5.69.976-3.143 0-4.714 0-5.69-.976-.977-.976-.977-2.548-.977-5.69 0-3.143 0-4.714.977-5.69.976-.977 2.547-.977 5.69-.977 3.143 0 4.714 0 5.69.976.65.65.867 1.562.94 3.024"
        stroke="currentColor"
        strokeLinecap="round"
      />
    </BaseIcon>
  );
}
