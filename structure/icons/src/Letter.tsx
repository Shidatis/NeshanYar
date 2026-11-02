import BaseIcon from "../base-icon";
import type { SvgIcon } from "../icon.types";

export default function SvgIcon(props: SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 32 32" {...props}>
      <path
        d="M29.333 16c0 5.028 0 7.543-1.562 9.105-1.562 1.562-4.076 1.562-9.105 1.562h-5.333c-5.028 0-7.542 0-9.104-1.563-1.563-1.56-1.563-4.075-1.563-9.104s0-7.542 1.563-9.105c1.562-1.562 4.076-1.562 9.104-1.562h5.333c5.029 0 7.543 0 9.105 1.562.871.871 1.256 2.038 1.427 3.772"
        strokeWidth="1.5"
        strokeLinecap="round"
        stroke="currentColor"
      />
      <path
        d="m24 10.667-2.878 2.399c-2.45 2.04-3.674 3.06-5.122 3.06-.866 0-1.652-.364-2.667-1.093M10.4 12.667l-1.2-1-1.2-1"
        strokeWidth="1.5"
        strokeLinecap="round"
        stroke="currentColor"
      />
    </BaseIcon>
  );
}
