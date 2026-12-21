"use client";

import type {
  DisplayUnit,
  SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";
import type { SketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import SketchAppearanceSettings from "@/modules/dashboard/sketch/workspace/canvasRight/settings/SketchAppearanceSettings";
import SketchLayerSettings from "@/modules/dashboard/sketch/workspace/canvasRight/settings/SketchLayerSettings";
import Button from "st/components/Button";
import { IconSortHorizontal, IconSortVertical } from "icons";
import { mirrorSelectedItems } from "@/modules/dashboard/sketch/workspace/canvasRight/settings/selectionActions";
type Props = {
  session: SketchSession;
  selectedItem: SketchItem | undefined;
  selectedItems: SketchItem[];
  selectionCount?: number;
  displayUnit: DisplayUnit;
  onCommitText?: () => void;
  onActionComplete?: () => void;
};

const DesignTab = ({
  session,
  selectedItem,
  selectionCount = 0,
  displayUnit,
  onCommitText,
  onActionComplete,
  selectedItems,
}: Props) => {
  const mirror = (axis: "horizontal" | "vertical") => {
    if (mirrorSelectedItems(session, axis)) onActionComplete?.();
  };
  if (selectedItem === undefined && selectionCount > 1) {
    return (
      <div>
        <div className="border-border-subtle gap-8x p-8x flex flex-row items-center border-y">
          <Button
            color="ghost"
            variant="outlined"
            size="lg"
            iconLeft={<IconSortHorizontal width={24} height={24} />}
            className="w-full shadow-sm"
            onPress={() => mirror("horizontal")}
          >
            آینه افقی
          </Button>

          <Button
            color="ghost"
            variant="outlined"
            size="lg"
            iconLeft={<IconSortVertical width={24} height={24} />}
            className="w-full shadow-sm"
            onPress={() => mirror("vertical")}
          >
            آینه عمودی
          </Button>
        </div>

        <SketchAppearanceSettings
          session={session}
          items={selectedItems}
          displayUnit={displayUnit}
          onActionComplete={onActionComplete}
        />
      </div>
    );
  }
  if (selectedItem === undefined) {
    return (
      <div className="p-16x flex items-center justify-center">
        <p className="heading-6 text-font-error">
          {selectionCount > 1
            ? "چند آیتم انتخاب شده است؛ برای ویرایش مشخصات فقط یک آیتم را انتخاب کنید"
            : "لطفا آیتم جدید اضافه کنید یا یکی از آیتم‌های حاضر در بوم را انتخاب کنید"}
        </p>
      </div>
    );
  }
  return (
    <div>
      {/* key: a new name draft per item, never shared between items */}
      <SketchLayerSettings
        key={selectedItem.id}
        session={session}
        item={selectedItem}
        onCommitText={onCommitText}
        onActionComplete={onActionComplete}
      />
      <div className="border-border-subtle gap-8x p-8x flex flex-row items-center border-y">
        <Button
          color="ghost"
          variant="outlined"
          size="lg"
          iconLeft={<IconSortHorizontal width={24} height={24} />}
          // isDisabled
          className="w-full shadow-sm"
          onPress={() => mirror("horizontal")}
        >
          آینه افقی
        </Button>
        <Button
          color="ghost"
          variant="outlined"
          size="lg"
          iconLeft={<IconSortVertical width={24} height={24} />}
          // isDisabled
          className="w-full shadow-sm"
          onPress={() => mirror("vertical")}
        >
          آینه عمودی
        </Button>
      </div>
      <SketchAppearanceSettings
        session={session}
        item={selectedItem}
        displayUnit={displayUnit}
          onActionComplete={onActionComplete}
      />
    </div>
  );
};

export default DesignTab;
