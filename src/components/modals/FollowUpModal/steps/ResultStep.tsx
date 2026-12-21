import type { ActionAttachment } from "@/modules/dashboard/opportunity/opportunity.types";
import FileInput from "st/components/Form/FileUpload/FileInput";
import { OptionRow } from "../FollowUpModalParts";

type Props = {
  answeredLabel?: string;
  showFileUpload?: boolean;
  attachment: ActionAttachment | null;
  onAttachmentChange: (attachment: ActionAttachment | null) => void;
  onAnswered: () => void;
  onNoAnswer: () => void;
  onCancelled: () => void;
  isSubmitting: boolean;
  isCancelling: boolean;
};

const ResultStep = ({
  answeredLabel = "مشتری پاسخ داد",
  showFileUpload = true,
  attachment,
  onAttachmentChange,
  onAnswered,
  onNoAnswer,
  onCancelled,
  isSubmitting,
  isCancelling,
}: Props) => (
  <div className="gap-24x flex flex-col">
    <div className="gap-12x flex flex-col">
      <p className="heading-b6 text-font-default">نتیجه پیگیری</p>
      <OptionRow
        label={answeredLabel}
        onPress={onAnswered}
        isDisabled={isSubmitting}
      />
      <OptionRow
        label="هنوز پاسخی دریافت نشد"
        onPress={onNoAnswer}
        isDisabled={isSubmitting}
      />
      <OptionRow
        label="فعلا منتفی شد"
        onPress={onCancelled}
        isPending={isCancelling}
        isDisabled={isSubmitting && !isCancelling}
      />
    </div>
    {showFileUpload ? (
      <FileInput
        label="بارگذاری فایل"
        buttonText="بارگذاری فایل"
        placeholder="فایل مورد نظر خود را بارگذاری کنید."
        value={attachment}
        onChange={(data) =>
          onAttachmentChange(
            data && typeof data === "object" && !Array.isArray(data)
              ? data
              : null,
          )
        }
        restType="product"
        slug="/upload/file"
        dividerAxis="vertical"
        showImage={false}
        fullData
        isDisabled={isSubmitting}
        className="[&>div:empty]:hidden"
      />
    ) : null}
  </div>
);

export default ResultStep;
