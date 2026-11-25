import { IconCheck } from "icons";
import Button from "st/components/Button";
import { StepFooter } from "../FollowUpModalParts";

type Props = {
  outcomeLabel: string;
  onAddNewAction: () => void;
  onBack: () => void;
  isSubmitting?: boolean;
};

/** صفحه تایید طرح / پیش‌فاکتور — امکان ثبت اقدام جدید */
const OutcomeApprovedStep = ({
  outcomeLabel,
  onAddNewAction,
  onBack,
  isSubmitting,
}: Props) => (
  <div className="gap-24x flex flex-col">
    <div className="bg-surface-successSubtle rounded-12r p-16x gap-12x flex flex-col items-center text-center">
      <div className="bg-success-500 rounded-12r flex size-12 shrink-0 items-center justify-center text-white">
        <IconCheck width={22} height={22} />
      </div>
      <div className="gap-8x flex flex-col items-center">
        <p className="heading-b6 text-font-success">
          نتیجه پیگیری: {outcomeLabel}
        </p>
        <p className="body-base text-font-default">
          پیگیری با تایید مشتری به پایان رسید. در صورت نیاز می‌توانید یک اقدام
          جدید برای فرصت فروش ثبت کنید.
        </p>
      </div>
    </div>

    <StepFooter onBack={onBack}>
      <Button
        className="w-full"
        onPress={onAddNewAction}
        isPending={isSubmitting}
      >
        ثبت اقدام جدید
      </Button>
    </StepFooter>
  </div>
);

export default OutcomeApprovedStep;
