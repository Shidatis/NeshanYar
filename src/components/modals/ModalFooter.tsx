import React from "react";
import Button from "st/components/Button";
import { cn } from "st/utils/utils";

interface Props {
  onOpenChange: (data: boolean) => void;
  submitButtonText: string;
  cancelButtonText?: string;
  isPending?: boolean;
  isDisabled?: boolean;
  planLocked?: boolean;
  planFeature?: string;
  actionsEnd?: boolean;
  type?: "delete" | "default";
}

const ModalFooter: React.FC<Props> = ({
  submitButtonText,
  cancelButtonText = "لغو و بستن",
  onOpenChange,
  isPending,
  isDisabled,
  planLocked,
  planFeature,
  type = "default",
  actionsEnd = false,
}) => {
  return (
    <div
      className={cn(
        "pt-12x gap-16x border-border-subtle flex flex-col-reverse border-t border-dashed sm:flex-row",
        actionsEnd && "sm:justify-end",
      )}
    >
      <Button
        color="ghost"
        onPress={() => onOpenChange(false)}
        className={cn("w-full", actionsEnd && "sm:w-fit")}
      >
        {cancelButtonText}
      </Button>
      <Button
        className={cn("w-full", actionsEnd && "sm:w-fit")}
        type="submit"
        color={type === "delete" ? "error" : "primary"}
        isPending={isPending}
        isDisabled={isDisabled}
        planLocked={planLocked}
        planFeature={planFeature}
      >
        {submitButtonText}
      </Button>
    </div>
  );
};

export default ModalFooter;
