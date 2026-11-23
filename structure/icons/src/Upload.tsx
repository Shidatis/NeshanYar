import BaseIcon from "../base-icon";
import type { SvgIcon } from "../icon.types";

export default function SvgIcon(props: SvgIcon) {
  return (
    <BaseIcon viewBox="0 0 24 24" {...props}>
      <path
        d="M12 15V2M9 5.5 12 2l3 3.5"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="currentColor"
      />
      <path
        d="M8 21.998h8c2.828 0 4.243 0 5.121-.878.879-.88.879-2.293.879-5.122v-1c0-2.828 0-4.242-.879-5.121C20.353 9.109 19.175 9.012 17 9M7 9c-2.175.012-3.353.109-4.121.877C2 10.756 2 12.17 2 14.998v1c0 2.829 0 4.243.879 5.122.3.3.662.497 1.121.627"
        strokeWidth="1.5"
        strokeLinecap="round"
        stroke="currentColor"
      />
    </BaseIcon>
  );
}
