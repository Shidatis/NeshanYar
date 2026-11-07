"use client";

import type { SketchItem } from "@/modules/dashboard/sketch/store/Sketch.types";
import SketchAppearanceSettings from "../SketchAppearanceSettings";
import SketchLayerSettings from "../SketchLayerSettings";
import Button from "st/components/Button";
import { IconSortHorizontal, IconSortVertical } from "icons";

type Props = {
  selectedItem: SketchItem;
};

const DesignTab = ({ selectedItem }: Props) => {
  if (selectedItem === undefined) {
    return (
      <div className="p-16x flex items-center justify-center">
        <p className="heading-6 text-font-error">
          لطفا آیتم جدید اضافه کنید یا یکی از آیتم‌های حاضر در بوم را انتخاب
          کنید
        </p>
      </div>
    );
  }
  return (
    <div>
      <SketchLayerSettings item={selectedItem} />
      <div className="border-border-subtle gap-8xx flex flex-row items-center border-y">
        <Button
          color="ghost"
          size="lg"
          iconLeft={<IconSortHorizontal width={24} height={24} />}
        >
          آینه افقی
        </Button>
        <Button
          color="ghost"
          size="lg"
          iconLeft={<IconSortVertical width={24} height={24} />}
        >
          آینه عمودی
        </Button>
      </div>
      <SketchAppearanceSettings />
    </div>
  );
};

export default DesignTab;
