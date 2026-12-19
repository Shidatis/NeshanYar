import type { SalesOpStage } from "@/modules/dashboard/opportunity/opportunity.types";
import Button from "st/components/Button";
import { HintBox, StageBadge, StepFooter } from "../FollowUpModalParts";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";

type Props = {
  stage?: SalesOpStage;
  onConvert: () => void;
  onBack: () => void;
  isSubmitting: boolean;
};

const ConvertStep = ({ stage, onConvert, onBack, isSubmitting }: Props) => {
  const { canOperate } = usePlanAccess();
  const canWriteCrm = canOperate("crm");
  return (
  <div className="gap-24x flex flex-col">
    <StageBadge stage={stage} />
    <HintBox
      title="پرونده آماده تبدیل است"
      description="اطلاعات مشتری و فرصت حفظ می‌شود و پروژه از همین پرونده ایجاد خواهد شد."
    />
    <StepFooter onBack={onBack}>
      <Button
        className="w-full"
        onPress={onConvert}
        isPending={isSubmitting}
        planLocked={!canWriteCrm} planFeature="crm"
      >
        تبدیل به پروژه
      </Button>
    </StepFooter>
  </div>
  );
};

export default ConvertStep;
