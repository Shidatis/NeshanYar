import type { SalesOpStage } from "@/modules/dashboard/opportunity/opportunity.types";
import { IconArrowLeft, IconConfetti, IconLightbulb, IconSmile } from "icons";
import { ResultMessage } from "@/components/ResultMessage";
import {
  CONGRATS,
  PROJECT_STAGE_LABEL,
  STAGE_LABELS,
} from "../followUpModal.constants";

type Props = {
  stage: SalesOpStage;
  opportunityTitle: string;
  onClose: () => void;
};

/** پیام تبریک تبدیل به پروژه (متن بر اساس مرحله قبلی) */
const CongratsStep = ({ stage, opportunityTitle, onClose }: Props) => {
  const content = CONGRATS[stage];

  return (
    <ResultMessage
      icon={<IconConfetti width={28} height={28} />}
      title={content.title(opportunityTitle)}
      onClose={onClose}
    >
      <div className="body-base text-font-default">
        {content.lines.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
      {content.highlight && (
        <p className="heading-b6 text-font-default">{content.highlight}</p>
      )}
      <div className="gap-12x text-font-accent body-base mt-12x flex flex-wrap items-center justify-center">
        <span className="gap-4x flex items-center line-through">
          <IconLightbulb className="shrink-0" />
          {STAGE_LABELS[stage]}
        </span>
        <IconArrowLeft className="shrink-0" />
        <span className="gap-4x flex items-center">
          <IconSmile className="shrink-0" />
          {PROJECT_STAGE_LABEL}
        </span>
      </div>
    </ResultMessage>
  );
};

export default CongratsStep;
