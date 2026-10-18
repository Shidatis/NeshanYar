import type { SalesOpStage } from "@/modules/dashboard/opportunity/opportunity.types";
import Button from "st/components/Button";
import { HintBox, StageBadge, StepFooter } from "../FollowUpModalParts";

type Props = {
  stage: SalesOpStage;
  onConvert: () => void;
  onBack: () => void;
};

/** تأیید تبدیل فرصت به پروژه */
const ConvertStep = ({ stage, onConvert, onBack }: Props) => (
  <div className="gap-24x flex flex-col">
    <StageBadge stage={stage} />
    <HintBox
      title="پرونده آماده تبدیل است"
      description="اطلاعات مشتری و فرصت حفظ می‌شود و پروژه از همین پرونده ایجاد خواهد شد."
    />
    <StepFooter onBack={onBack}>
      <Button className="w-full" onPress={onConvert}>
        تبدیل به پروژه
      </Button>
    </StepFooter>
  </div>
);

export default ConvertStep;
