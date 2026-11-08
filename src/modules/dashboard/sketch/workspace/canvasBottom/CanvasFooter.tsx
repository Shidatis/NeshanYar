import StepperInput from "st/components/Form/StepperInput";

const CanvasFooter = () => {
  return (
    <div className="bg-surface-subtle p-8x gap-8x border-border-subtle flex w-full flex-row items-center justify-between border">
      <div className="gap-8x text-font-default flex w-full flex-row items-center">
        <p className="body-base">زوم:</p>
        <p className="body-base">100%</p>—
        <p className="body-base">مرجع مکان ماوس</p>
      </div>
      <StepperInput
        value={100}
        min={10}
        max={1000}
        step={10}
        className="border-border-subtle w-fit rounded-full border"
        onChange={(value) => {
          console.log(value);
        }}
        Right={<span>%</span>}
      />
    </div>
  );
};

export default CanvasFooter;
