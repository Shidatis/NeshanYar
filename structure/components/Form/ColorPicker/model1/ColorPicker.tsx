import React from "react";
import { Button } from "react-aria-components/Button";
import {
  ColorPicker as AriaColorPicker,
  type ColorPickerProps as AriaColorPickerProps,
} from "react-aria-components/ColorPicker";
import { DialogTrigger } from "react-aria-components/Dialog";
import { ColorSwatch } from "./ColorSwatch";
import { Dialog, Popover } from "react-aria-components";
import { ColorArea } from "./ColorArea";
import { ColorSlider } from "./ColorSlider";
import { ColorField } from "./ColorField";
// import { FocusRing } from "react-aria";
import { tv } from "tailwind-variants";

const buttonStyles = tv({
  // extend: FocusRing,
  base: "border-0 bg-transparent flex gap-2 items-center cursor-default rounded-xs font-sans text-sm text-neutral-800 dark:text-neutral-200 [-webkit-tap-highlight-color:transparent]",
});

export type ColorPickerProps = Omit<AriaColorPickerProps, "children">;

export function ColorPicker({ ...props }: ColorPickerProps) {
  return (
    <AriaColorPicker {...props}>
      <DialogTrigger>
        <Button className={buttonStyles}>
          <ColorSwatch />
        </Button>
        <Popover placement="bottom start" offset={15}>
          <Dialog className="border-border-strong p-16x rounded-12r flex flex-col gap-2 border bg-surface-defaultWhite! shadow-md">
            <ColorArea
              colorSpace="hsb"
              xChannel="saturation"
              yChannel="brightness"
            />
            <ColorSlider colorSpace="hsb" channel="hue" />
            <ColorField label="Hex" />
          </Dialog>
        </Popover>
      </DialogTrigger>
    </AriaColorPicker>
  );
}
