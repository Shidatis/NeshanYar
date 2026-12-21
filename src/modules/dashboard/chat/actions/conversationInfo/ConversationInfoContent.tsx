"use client";
import { IconInfoCircle } from "icons";
import type { ConversationInfoData } from "@/modules/dashboard/chat/types/chat";
import { useApiQuery } from "st/hooks/useApi";
import { GetApi } from "st/constants/api";
import { useActiveConversation } from "../../hooks/useActiveConversation";
import { SearchBar } from "st/components/Table";
import { useState } from "react";
import { cn } from "st/utils/utils";
import { formatFileSize } from "st/utils/parser";
import { downloadFile } from "../../utils/downloadFIle";

const ConversationInfoContent = ({ data }: { data: ConversationInfoData }) => {
  const chatId = useActiveConversation().activeId ?? "";
  const [searchValue, setSearchValue] = useState("");
  const { data: conversationFilesData } = useApiQuery<{
    data: {
      items: {
        id: string;
        key: string;
        url: string;
        originalName: string;
        size: string;
        createdAt: string;
      }[];
      total: number;
      page: number;
      limit: number;
    };
  }>({
    url: chatId ? GetApi.conversationFiles.url(chatId) : "",
    queryKey: chatId
      ? GetApi.conversationFiles.key(chatId)
      : ["conversation-files-empty"],
    params: {
      page: 1,
      pageSize: 10,
      search: searchValue,
    },
    queryOptions: { enabled: Boolean(chatId) },
  });
  const files = conversationFilesData?.data.items ?? [];
  return (
    <div className="gap-24x flex min-h-0 flex-1 flex-col">
      <div className="pb-12x p-16x gap-8x border-border-default lg:bg-surface-default flex shrink-0 flex-col border-b border-dashed">
        <div className="gap-8x flex w-full flex-row items-start">
          <IconInfoCircle width={24} height={24} />
          <h6 className="heading-b5 text-font-default">اطلاعات گفتگو</h6>
        </div>
        <p className="text-font-default body-base">
          موضوع گفتگو: {data.subject}
        </p>
        <p className="text-font-neutral body-base">
          شماره تماس مشتری: {data.customerPhone}
        </p>
      </div>

      <div className="gap-16x flex min-h-0 flex-1 flex-col">
        <div className="p-10x gap-16x border-border-default flex shrink-0 flex-col border-b">
          <h6 className="heading-b6 text-font-default">اطلاعات فرصت</h6>
          <div className="gap-8x flex flex-row items-center">
            <span className="body-base text-font-default">
              فرصت فروش مرتبط:
            </span>
            <span className="body-base text-font-default">
              {data.related.title}
            </span>
          </div>
          <div className="gap-8x flex flex-row items-center">
            <span className="body-base text-font-default">مرحله فرصت:</span>
            <span className="body-base text-font-default">
              {data.related.stage}
            </span>
          </div>
        </div>

        <div className="p-10x gap-16x border-border-default flex min-h-0 flex-col border-b lg:flex-1">
          <h6 className="heading-b6 text-font-default">
            فایل‌های ارسال شده ( {files.length} )
          </h6>
          <div>
            <SearchBar
              search={searchValue}
              onSearchChange={(e) => setSearchValue(e)}
              placeholder="جستجوی از بین فایل‌ها"
            />
          </div>{" "}
          <div className="gap-16x flex min-h-0 flex-1 flex-col overflow-y-auto">
            {" "}
            {files.length > 0 ? (
              files.map((f) => (
                <FileRow
                  key={f.id}
                  name={f.originalName}
                  url={f.url}
                  size={Number(f.size)}
                />
              ))
            ) : (
              <div className="flex flex-1 items-center justify-center">
                <p
                  className={cn(
                    "body-base text-font-neutral",
                    searchValue.length > 0 && "text-font-error",
                  )}
                >
                  {searchValue.length > 0
                    ? "فایلی یافت نشد"
                    : "تاکنون فایلی ارسال نشده‌است"}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const FileRow = ({
  name,
  url,
  size,
}: {
  name: string;
  url: string;
  size: number;
}) => {
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownload = async () => {
    if (isDownloading) return;
    setIsDownloading(true);
    await downloadFile(url, name);
    setIsDownloading(false);
  };

  return (
    <button
      type="button"
      onClick={handleDownload}
      disabled={isDownloading}
      aria-label={`دانلود ${name}`}
      className="gap-8x flex w-full cursor-pointer flex-row items-center justify-between text-start disabled:opacity-60"
    >
      <span
        dir="auto"
        className="body-base text-font-default min-w-0  truncate"
      >
        {name}
      </span>
      <span dir="ltr" className="body-xs text-font-neutral shrink-0">
        {formatFileSize(size)}
      </span>
    </button>
  );
};

export default ConversationInfoContent;
