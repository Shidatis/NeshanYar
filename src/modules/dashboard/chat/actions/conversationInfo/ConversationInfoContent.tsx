// ConversationInfoContent.tsx
"use client";
import { IconInfoCircle } from "icons";
import { SearchBar } from "st/components/Table";
import type { ConversationInfoData } from "@/modules/dashboard/chat/types/chat";
import Link from "next/link";

const ConversationInfoContent = ({ data }: { data: ConversationInfoData }) => (
  <div className="gap-24x flex min-h-0 flex-1 flex-col">
    <div className="pb-12x p-16x gap-8x border-border-default lg:bg-surface-default flex shrink-0 flex-col border-b border-dashed">
      <div className="gap-8x flex w-full flex-row items-start">
        <IconInfoCircle width={24} height={24} />
        <h6 className="heading-b5 text-font-default">اطلاعات گفتگو</h6>
      </div>
      <p className="text-font-default body-base">موضوع گفتگو: {data.subject}</p>
      <p className="text-font-neutral body-base">
        شماره تماس مشتری: {data.customerPhone}
      </p>
    </div>

    <div className="gap-16x flex min-h-0 flex-1 flex-col">
      <div className="p-10x gap-16x border-border-default flex shrink-0 flex-col border-b">
        <h6 className="heading-b6 text-font-default">اطلاعات فرصت</h6>
        <Row label="فرصت فروش مرتبط" value={data.opportunity.title} />
        <Row label="مرحله فرصت" value={data.opportunity.stage} />
      </div>

      <div className="p-10x gap-16x border-border-default flex min-h-0 flex-col border-b lg:flex-1">
        <h6 className="heading-b6 text-font-default">
          فایل‌های ارسال شده ( {data.files.length} )
        </h6>
        <div>
          <SearchBar placeholder="جستجوی از بین فایل‌ها" />
        </div>{" "}
        <div className="gap-16x flex min-h-0 flex-1 flex-col overflow-y-auto">
          {" "}
          {data.files.map((f) => (
            <Row key={f.id} label={f.name} value={f.size} swap hasLink />
          ))}
        </div>
      </div>
    </div>
  </div>
);

const Row = ({
  label,
  value,
  swap,
  hasLink,
}: {
  label: string;
  value: string;
  swap?: boolean;
  hasLink?: boolean;
}) => (
  <div className="flex flex-row items-center justify-between">
    <p
      className={
        swap ? "body-base text-font-default" : "body-base text-font-neutral"
      }
    >
      {label}
    </p>
    {hasLink ? (
      <Link
        href={`${value}`}
        target="_blank"
        className="body-base text-font-default"
      >
        {value}
      </Link>
    ) : (
      <p
        className={
          swap ? "body-base text-font-neutral" : "body-base text-font-default"
        }
      >
        {value}
      </p>
    )}
  </div>
);

export default ConversationInfoContent;
