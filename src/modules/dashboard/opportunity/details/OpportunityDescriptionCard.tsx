"use client";

import { IconAdd, IconBillList } from "icons";
import Button from "st/components/Button";
import { cn } from "st/utils/utils";

type Props = {
  description?: string;
  className?: string;
};

const OpportunityDescriptionCard = ({ description, className }: Props) => {
  const hasDescription = Boolean(description?.trim());

  return (
    <div
      className={cn(
        "border-border-subtle rounded-12r bg-surface-defaultWhite flex h-fit  flex-col border",
        className,
      )}
    >
      <div className="border-border-subtle gap-8x p-16x flex items-center border-b">
        <IconBillList />
        <h6 className="heading-b6">توضیح در مورد فرصت فروش</h6>
      </div>

      <div className="gap-16x p-16x flex flex-1 flex-col justify-between">
        <h6 className="text-font-neutral heading-6">توضیح کوتاه</h6>
        {hasDescription ? (
          <p className="body-base text-font-default whitespace-pre-wrap">
            {description}
          </p>
        ) : (
          <p className="body-base ">
            هنوز هیچ توضیحی برای این فرصت فروش یادداشت نشده است.
          </p>
        )}

        <div className="border-border-default pt-8x border-t border-dashed">
          <Button color="ghost" iconLeft={<IconAdd className="size-5" />}>
            {hasDescription ? "ویرایش توضیح کوتاه" : "افزودن توضیح کوتاه"}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default OpportunityDescriptionCard;
