import React from "react";
import Button from "st/components/Button";
import { cn } from "st/utils/utils";

interface Props {
  onOpenChange: (data: boolean) => void;
  submitButtonText: string;
  cancelButtonText?: string;
  isPending?: boolean;
  /** Desktop: shrink action buttons and align end (use on wide modals) */
  actionsEnd?: boolean;
  type?: "delete" | "default";
}

const ModalFooter: React.FC<Props> = ({
  submitButtonText,
  cancelButtonText = "لغو و بستن",
  onOpenChange,
  isPending,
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
        className="w-full"
        type="submit"
        color={type === "delete" ? "error" : "primary"}
        isPending={isPending}
      >
        {submitButtonText}
      </Button>
    </div>
  );
};

export default ModalFooter;
