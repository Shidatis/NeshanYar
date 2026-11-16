import StepperInput from "st/components/Form/StepperInput";

import { MIN_ZOOM, MAX_ZOOM } from "../../application/viewport/viewport";

interface CanvasFooterProps {
  zoomPercent?: number;
  onZoomChange?: (percent: number) => void;
}

const CanvasFooter = ({
  zoomPercent = 100,
  onZoomChange,
}: CanvasFooterProps) => {
  return (
    <div className="bg-surface-subtle p-8x gap-8x border-border-subtle flex w-full flex-row items-center justify-between border">
      <div className="gap-8x text-font-default flex w-full flex-row items-center">
        <p className="body-base">زوم:</p>
        <p className="body-base">{zoomPercent}%</p>—
        <p className="body-base">مرجع مکان ماوس</p>
      </div>
      <StepperInput
        value={zoomPercent}
        syncInputWithValue
        commitOnBlur
        min={MIN_ZOOM * 100}
        max={MAX_ZOOM * 100}
        step={10}
        allowDecimal
        className="border-border-subtle w-fit rounded-full border"
        onChange={(value) => {
          if (
            typeof value !== "number" ||
            !Number.isFinite(value) ||
            value <= 0
          )
            return;
          onZoomChange?.(
            Math.min(MAX_ZOOM * 100, Math.max(MIN_ZOOM * 100, value)),
          );
        }}
        Right={<span>%</span>}
      />
    </div>
  );
};

export default CanvasFooter;
