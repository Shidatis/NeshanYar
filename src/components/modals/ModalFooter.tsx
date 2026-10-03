import React from "react";
import Button from "st/components/Button";

interface Props {
  onOpenChange: (data: boolean) => void;
  submitButtonText: string;
  cancelButtonText?: string;
}

const ModalFooter: React.FC<Props> = ({
  submitButtonText,
  cancelButtonText = "لغو و بستن",
  onOpenChange,
}) => {
  return (
    <div className="pt-12x gap-16x flex flex-col-reverse border-t border-dashed sm:flex-row">
      <Button
        color="ghost"
        onPress={() => onOpenChange(false)}
        className="w-full"
      >
        {cancelButtonText}
      </Button>
      <Button className="w-full" type="submit">
        {submitButtonText}
      </Button>
    </div>
  );
};

export default ModalFooter;
