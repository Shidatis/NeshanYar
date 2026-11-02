"use client";

import type { SketchItem } from "@/modules/dashboard/sketch/store/Sketch.types";
import SketchAppearanceSettings from "../SketchAppearanceSettings";
import SketchLayerSettings from "../SketchLayerSettings";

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
      <SketchAppearanceSettings />
    </div>
  );
};

export default DesignTab;
