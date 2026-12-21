import { IconTrashBin } from "icons";
import React from "react";
import Button from "st/components/Button";
import Checkbox from "st/components/Form/Checkbox";
import { formatNumber, timeDifference } from "st/utils/parser";
import { toPersianDateShort } from "st/utils/utils";

interface IReceiptChooseBoxProps {
  title: string;
  amount: number;
  createdAt: string;
  validUntil: string;
  onView?: () => void;
  onFollowUp?: () => void;
  onSend?: () => void;
  isSending?: boolean;
  onDelete?: VoidFunction;
  isDeleting?: boolean;
  isMain?: boolean;
  onMainChange?: (data: boolean) => void;
  isMainPending?: boolean;
}

const ReceiptChooseBox: React.FC<IReceiptChooseBoxProps> = ({
  title: propTitle,
  amount,
  createdAt,
  validUntil,
  onView,
  onFollowUp,
  onSend,
  isSending,
  onDelete,
  isDeleting,
  isMain,
  onMainChange,
  isMainPending,
}) => {
  const title = "پیش‌فاکتور #" + propTitle;
  const amountTitle = `${formatNumber(amount)} تومان`;
  const createdAtTitle = "ایجاد شده: " + timeDifference(createdAt);
  const validUntilTitle = "معتبر تا " + toPersianDateShort(validUntil);

  const metaItems = [
    { key: "amount", label: amountTitle },
    { key: "created", label: createdAtTitle },
    { key: "valid", label: validUntilTitle },
  ];

  return (
    <div className="border-border-subtle hover:border-border-brandSubtle fast rounded-8r gap-24x p-12x bg-surface-defaultWhite flex flex-col border ease-in  ">
      <div className="gap-8x flex min-w-0 flex-col">
        <div className="flex justify-between">
          <h6 className="heading-b6">{title}</h6>
          <Button
            iconLeft={<IconTrashBin />}
            color="error"
            variant="outlined"
            onPress={onDelete}
            isPending={isDeleting}
            isDisabled={!onDelete}
            size="sm"
          />
        </div>

        <div className="gap-8x text-font-brand body-base flex flex-col md:hidden">
          {metaItems.map((item) => (
            <div key={item.key} className="gap-8x flex items-center">
              <Circle />
              <span>{item.label}</span>
            </div>
          ))}
        </div>

        <div className="gap-8x text-font-brand body-base hidden items-center md:flex">
          <span>{amountTitle}</span>
          <Circle />
          <span>{createdAtTitle}</span>
          <Circle />
          <span>{validUntilTitle}</span>
        </div>
      </div>

      <div className="@container">
        <div className="gap-8x flex items-center justify-between">
          {onView && (
            <Button
              size="md"
              color="secondary"
              className=" shrink-0"
              onPress={onView}
            >
              مشاهده
            </Button>
          )}
          <div className="gap-8x  ms-auto flex items-center">
            {onFollowUp && (
              <Button
                size="md"
                variant="outlined"
                className=" shrink-0"
                onPress={onFollowUp}
              >
                ثبت اقدام
              </Button>
            )}
            <Button
              size="md"
              className=" shrink-0"
              onPress={onSend}
              isPending={isSending}
              isDisabled={!onSend}
            >
              <span className="md:hidden">ارسال پیش‌فاکتور</span>
              <span className="hidden md:inline">ارسال فاکتور</span>
            </Button>
          </div>
        </div>
      </div>
      <div className="pt-8x border-border-default border-t">
        <Checkbox
          label="ذخیره به عنوان پیش‌فاکتور نهایی"
          value={isMain}
          onChange={onMainChange}
          isDisabled={isMainPending || !onMainChange}
        />
      </div>
    </div>
  );
};
const Circle = () => (
  <div className="bg-primary-500 size-2 shrink-0 rounded-full" />
);
export default ReceiptChooseBox;
