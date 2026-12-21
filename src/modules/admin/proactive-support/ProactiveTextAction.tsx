import type { ReactNode } from "react";
import { IconArrowRightUp } from "icons";
import Button from "st/components/Button";

type Props = {
  children: ReactNode;
  onPress?: () => void;
};

const ProactiveTextAction = ({ children, onPress }: Props) => {
  return (
    <Button
      color="ghost"
      size="sm"
      onPress={onPress}
      iconLeft={<IconArrowRightUp width={20} height={20} />}
      className="text-font-brand border-transparent bg-transparent shadow-none hover:border-transparent hover:bg-transparent hover:underline hover:shadow-none pressed:border-transparent pressed:bg-transparent pressed:underline pressed:shadow-none"
    >
      {children}
    </Button>
  );
};

export default ProactiveTextAction;
