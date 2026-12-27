import { IconClose } from "icons";
import React, { type ReactNode } from "react";
import Button from "st/components/Button";

interface props {
  title: ReactNode;
  description?: string;
  onOpenChange: (data: boolean) => void;
  action?: ReactNode;
}

const ModalHeader: React.FC<props> = ({
  title,
  description,
  onOpenChange,
  action,
}) => {
  return (
    <div className="gap-8x pb-12x border-border-subtle flex justify-between border-b border-dashed sm:border-none sm:pb-0">
      <div className="gap-2x flex flex-col">
        <h6 className="heading-b6 gap-8x flex items-center">{title}</h6>
        <p className="body-base text-font-neutral">{description}</p>
      </div>
      <div className="gap-8x flex shrink-0 items-center">
        {action}
        <Button
          iconLeft={<IconClose />}
          color="ghost"
          onPress={() => onOpenChange(false)}
          aria-label="close"
          className="hidden sm:block"
          shape="rounded"
        />
      </div>
    </div>
  );
};

export default ModalHeader;
