import { IconClose } from "icons";
import React from "react";
import Button from "st/components/Button";

interface props {
  title: string;
  description?: string;
  onOpenChange: (data: boolean) => void;
}

const ModalHeader: React.FC<props> = ({ title, description, onOpenChange }) => {
  return (
    <div className="gap-8x pb-12x border-border-subtle flex justify-between border-b border-dashed sm:border-none sm:pb-0">
      <div className="gap-2x flex flex-col">
        <h6 className="heading-b6">{title}</h6>
        <p className="body-base text-font-neutral">{description}</p>
      </div>
      <Button
        iconLeft={<IconClose />}
        color="ghost"
        onPress={() => onOpenChange(false)}
        aria-label="close"
        className="hidden sm:block"
        shape="rounded"
      />
    </div>
  );
};

export default ModalHeader;
