"use client";

import Badge from "st/components/Badge";
import Button from "st/components/Button";
import { formatCompactPrice } from "st/utils/unitDisplay";
import { e2p } from "st/utils/parser";

interface ProjectsCardProps {
  title: string;
  customer: string;
  phone?: string;
  price: number;
  sellerName: string;
  status?: string;
  nextStep: string;
  onChangeStatus?: () => void;
  onLostOpportunity?: () => void;
  onManage?: () => void;
}

const ProjectsCard = ({
  title,
  customer,
  phone,
  price,
  sellerName,
  status,
  nextStep,
  onChangeStatus,
  onLostOpportunity,
  onManage,
}: ProjectsCardProps) => {
  return (
    <div className="gap-12x hover:border-border-brandSubtle rounded-6r p-12x flex flex-col border border-transparent bg-white transition-all duration-400 ease-in-out">
      <div className="gap-12x border-border-subtle pb-12x flex flex-col border-b">
        <div className="gap-8x flex items-center justify-between">
          <h6 className="heading-b6 text-font-default">{title}</h6>
          <h6 className="heading-b6 text-font-default shrink-0">
            {formatCompactPrice(price)}
          </h6>
        </div>
        <div className="gap-8x flex items-center justify-between">
          <p className="body-base text-font-neutral">{customer}</p>
          {phone ? (
            <p className="body-base text-font-brand shrink-0" dir="ltr">
              {e2p(phone)}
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
        onPointerDown={(event) => event.stopPropagation()}
      >
        <div className="gap-8x flex min-w-0 flex-wrap items-center">
          <Button
            size="md"
            color="ghost"
            className="flex-1"
            variant="outlined"
            onPress={onChangeStatus}
          >
            تغییر وضعیت
          </Button>
          <Button
            size="md"
            variant="outlined"
            color="error"
            onPress={onLostOpportunity}
          >
            فرصت از دست‌رفته
          </Button>
        </div>
        <Button
          size="md"
          variant="outlined"
          color="ghost"
          className="w-full"
          onPress={onManage}
        >
          مدیریت فرصت
        </Button>
      </div>
    </div>
  );
};

export default ProjectsCard;
