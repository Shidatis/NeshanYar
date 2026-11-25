import FileInput from "st/components/Form/FileUpload/FileInput";
import { OptionRow } from "../FollowUpModalParts";

type Props = {
  answeredLabel?: string;
  showFileUpload?: boolean;
  fileUrl: string | null;
  onFileChange: (url: string | null) => void;
  onAnswered: () => void;
  onNoAnswer: () => void;
  onCancelled: () => void;
  isSubmitting: boolean;
  isCancelling: boolean;
};

const ResultStep = ({
  answeredLabel = "مشتری پاسخ داد",
  showFileUpload = true,
  fileUrl,
  onFileChange,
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
        placeholder={
          fileUrl
            ? decodeURIComponent(
                fileUrl.split("?")[0].split("/").pop() ?? fileUrl,
              )
            : "فایل مورد نظر خود را بارگذاری کنید."
        }
        value={fileUrl}
        onChange={(data) =>
          onFileChange(typeof data === "string" && data ? data : null)
        }
        restType="product"
        slug="/upload/file"
        dividerAxis="vertical"
        showImage={false}
        isDisabled={isSubmitting}
        className="[&>div:empty]:hidden"
      />
    ) : null}
  </div>
);

export default ResultStep;
