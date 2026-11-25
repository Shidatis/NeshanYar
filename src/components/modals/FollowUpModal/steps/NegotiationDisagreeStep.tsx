import {
  NEGOTIATION_DISAGREE_REASON_LABELS,
  NEGOTIATION_DISAGREE_REASONS,
} from "../followUpModal.constants";
import type { NegotiationDisagreeReason } from "../followUpModal.types";
import { HintBox, OptionRow, StepFooter } from "../FollowUpModalParts";

type Props = {
  onSelect: (reason: NegotiationDisagreeReason) => void;
  onBack: () => void;
  isSubmitting?: boolean;
};

/** انتخاب دلیل عدم توافق با مشتری */
const NegotiationDisagreeStep = ({
  onSelect,
  onBack,
  isSubmitting,
}: Props) => (
  <div className="gap-24x flex flex-col">
    <HintBox
      title="نتیجه پیگیری: عدم توافق با مشتری"
      description="مشخص کنید دلیل عدم توافق شما با مشتری کدام یک از موارد زیر است."
    />

    <div className="gap-12x flex flex-col">
      {NEGOTIATION_DISAGREE_REASONS.map((reason) => (
        <OptionRow
          key={reason}
          label={NEGOTIATION_DISAGREE_REASON_LABELS[reason]}
          onPress={() => onSelect(reason)}
          isDisabled={isSubmitting}
        />
      ))}
    </div>

    <StepFooter onBack={onBack} />
  </div>
);

export default NegotiationDisagreeStep;
