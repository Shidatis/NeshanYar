"use client";

import { IconArrowLeft } from "icons";
import Button from "st/components/Button";
import { useSmartBack } from "st/hooks/useSmartBack";
import type { IButtonProps } from "st/types/elementTypes";

type BackButtonProps = Omit<
  IButtonProps,
  "children" | "iconLeft" | "iconRight" | "icon" | "iconOnly" | "onPress"
> & {
  fallbackHref: string;
};

const BackButton = ({
  fallbackHref,
  color = "ghost",
  ...rest
}: BackButtonProps) => {
  const goBack = useSmartBack(fallbackHref);

  return (
    <Button
      color={color}
      iconLeft={<IconArrowLeft />}
      onPress={goBack}
      {...rest}
    >
      بازگشت
    </Button>
  );
};

export default BackButton;
