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
  /** وقتی true باشد به‌جای history.back به fallbackHref می‌رود (مثلاً returnTo). */
  preferFallback?: boolean;
};

const BackButton = ({
  fallbackHref,
  preferFallback = false,
  color = "ghost",
  ...rest
}: BackButtonProps) => {
  const goBack = useSmartBack(fallbackHref, preferFallback);

  return (
    <Button
      color={color}
      iconLeft={<IconArrowLeft />}
      onPress={goBack}
      variant="outlined"
      {...rest}
    >
      بازگشت
    </Button>
  );
};

export default BackButton;
