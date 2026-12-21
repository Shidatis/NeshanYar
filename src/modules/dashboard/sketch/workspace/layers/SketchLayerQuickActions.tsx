import Button from "st/components/Button";
import { IconClose, IconTrashBin } from "icons";

type Props = {
  hasSelection: boolean;
  hasItems: boolean;
  onDuplicate: () => void;
  onDelete: () => void;
  onClear: () => void;
  readOnly?: boolean;
};

const SketchLayerQuickActions = ({
  hasSelection,
  // hasItems,
  onDuplicate,
  onDelete,
  // onClear,
  readOnly = false,
}: Props) => {
  return (
    <div className="gap-8x p-16x border-border-subtle flex shrink-0 flex-col border-t">
      <h6 className="heading-6 text-font-default">ابزارهای سریع</h6>

      <Button
        color="ghost"
        variant="outlined"
        size="sm"
        planLocked={readOnly}
        planFeature="design"
        isDisabled={!readOnly && !hasSelection}
        onPress={onDuplicate}
        className="w-full shadow-sm"
        position="start"
      >
        <span>تکثیر کردن</span>
        <span dir="ltr" className="opacity-60">
          Ctrl + D
        </span>
      </Button>

      <Button
        color="error"
        variant="outlined"
        size="sm"
        planLocked={readOnly}
        planFeature="design"
        isDisabled={!readOnly && !hasSelection}
        onPress={onDelete}
        position="start"
        className="w-full"
        iconRight={<IconTrashBin width={24} height={24} />}
      >
        حذف
        <span dir="ltr" className="opacity-60">
          Del{" "}
        </span>
      </Button>
    </div>
  );
};

export default SketchLayerQuickActions;
