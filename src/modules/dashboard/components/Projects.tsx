"use client";

import Badge from "st/components/Badge";
import Button from "st/components/Button";
import { toPersianDateFull } from "st/utils/utils";

interface ProjectsCardProps {
  title: string;
  customer: string;
  phone?: string;
  sellerName: string;
  lastFollowUpAt?: string;
  status?: string;
  nextStep: string;
  onChangeStatus?: () => void;
  onLostOpportunity?: () => void;
  onFollowUp?: () => void;
  isFollowUpPending?: boolean;
  onManage?: () => void;
}

const ProjectsCard = ({
  title,
  customer,
  phone,
  lastFollowUpAt,
  sellerName,
  status,
  nextStep,
  onChangeStatus,
  onLostOpportunity,
  onFollowUp,
  isFollowUpPending,
  onManage,
}: ProjectsCardProps) => {
  return (
    <div
      className="gap-12x hover:border-border-brandSubtle rounded-6r p-12x bg-surface-defaultWhite flex cursor-pointer flex-col border border-transparent shadow-md transition-all duration-400 ease-in-out"
      onClick={() => onManage()}
    >
      <div className="gap-12x border-border-subtle pb-12x flex flex-col border-b">
        <div className="gap-8x flex items-center justify-between">
          <h6 className="heading-b6 text-font-default">{title}</h6>
          {lastFollowUpAt && (
            <h6 className="body-base text-font-neutral whitespace-pre-wrap">
              آخرین پیگیری: {toPersianDateFull(lastFollowUpAt)}
            </h6>
          )}
        </div>
        <div className="gap-8x flex items-center justify-between">
          <p className="body-base text-font-neutral">{customer}</p>
          {phone ? (
            <p className="body-base text-font-brand shrink-0" dir="ltr">
              {phone}
            </p>
          ) : null}
        </div>
      </div>

      <div className="gap-8x flex items-center justify-between">
        <h6 className="heading-6 text-font-default">
          مسئول: <span>{sellerName}</span>
        </h6>
        {status ? (
          <Badge variant="outlined" color="success" size="sm" shape="default">
            {status}
          </Badge>
        ) : null}
      </div>

      <p className="body-base bg-surface-brandSubtle text-font-default rounded-8r p-8x">
        اقدام بعدی: <span>{nextStep}</span>
      </p>

      <div
        className="gap-8x flex flex-col"
        onClick={(event) => event.stopPropagation()}
        onPointerDown={(event) => event.stopPropagation()}
      >
        <div className="gap-8x flex min-w-0 flex-wrap items-center">
          <Button
            size="md"
            color="ghost"
            className="flex-1"
            variant="outlined"
            onPress={onChangeStatus}
            isDisabled={!onChangeStatus}
          >
            تغییر وضعیت
          </Button>
          <Button
            size="md"
            variant="outlined"
            color="error"
            onPress={onLostOpportunity}
            isDisabled={!onLostOpportunity}
          >
            فرصت از دست‌رفته
          </Button>
        </div>
        <Button
          size="md"
          variant="outlined"
          color="ghost"
          className="w-full"
          onPress={onFollowUp}
          isPending={isFollowUpPending}
          isDisabled={!onFollowUp}
        >
          ثبت اقدام
        </Button>
      </div>
    </div>
  );
};

export default ProjectsCard;
