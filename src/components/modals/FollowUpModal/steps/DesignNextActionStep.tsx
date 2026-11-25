import {
  AccentBox,
  HintBox,
  OptionRow,
  StepFooter,
} from "../FollowUpModalParts";
import { RELATED_OUTCOME_LABELS } from "../followUpModal.constants";
import type { RelatedOutcomeNextAction } from "../followUpModal.types";

type Props = {
  options: RelatedOutcomeNextAction[];
  onSelect: (action: RelatedOutcomeNextAction) => void;
  onBack: () => void;
  isSubmitting?: boolean;
};

/** گزینه‌های قدم بعدی برای فلو طراحی / پیش‌فاکتور */
const DesignNextActionStep = ({
  options,
  onSelect,
  onBack,
  isSubmitting,
}: Props) => (
  <div className="gap-24x flex flex-col">
    <HintBox
      title="مشتری پاسخ داد"
      description="فقط اقدام بعدی مرتبط را مشخص کنید."
    />
    <AccentBox className="p-16x rounded-12r">
      پیگیری بعدی شما در جزئیات فرصت‌فروش مورد نظر قابل مدیریت و مشاهده است.
    </AccentBox>

    <div className="gap-12x flex flex-col">
      {options.map((action) => (
        <OptionRow
          key={action}
          label={RELATED_OUTCOME_LABELS[action]}
          onPress={() => onSelect(action)}
          isDisabled={isSubmitting}
        />
      ))}
    </div>

    <StepFooter onBack={onBack} />
  </div>
);

export default DesignNextActionStep;
