"use client";
import { useCallback } from "react";
import { useInfiniteList } from "st/components/ListContainer";
import { IconDialog } from "icons";
import AddConversation from "@/modules/dashboard/chat/actions/createConversation/AddConversation";
import Tag from "st/components/Tag";
import { EmptyStateDefault, LoadMoreTrigger, SearchBar } from "st/components/Table";
import LoadingSpinner from "st/components/LoadingSpinner";
import ConversationItem from "./ConversationItem";
import type { Conversation } from "../types/chat";

const ConversationList = ({
  activeId,
  onSelect,
}: {
  activeId: string;
  onSelect: (id: string) => void;
}) => {
  const {
    data,
    setFilters,
    filters,
    isLoading,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useInfiniteList();
  const conversations = (data ?? []) as Conversation[];

  const filtersData: { id: string; label: string }[] = [
    { id: "all", label: "همه" },
    { id: "unread", label: "خوانده نشده" },
    { id: "read", label: "خوانده شده" },
  ];
  const readFilter = filters["readFilter"] ?? "all";

  const handleLoadMore = useCallback(() => {
    if (!hasNextPage || isFetchingNextPage) return;
    fetchNextPage();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  if (isLoading) return <LoadingSpinner />;

  return (
    <aside className="border-border-subtle flex flex-col border-l py-16x md:h-full md:min-h-0 md:w-67.5 lg:w-[320px]">
      <div className="gap-16x p-16x flex shrink-0 flex-col">
        <div className="flex flex-row items-center justify-between">
          <div className="gap-8x flex flex-row items-center">
            <IconDialog width={24} height={24} />
            <h5 className="heading-b5 text-font-default">گفتگو‌ها</h5>
          </div>
          <div className="hidden md:block">
            <AddConversation />
          </div>
        </div>
        <div className="gap-8x flex flex-col flex-wrap sm:flex-row sm:items-center">
          {Object.keys(filtersData).map((it) => (
            <Tag
              key={it}
              selected={readFilter === filtersData[it]?.id}
              onChange={(selected) => {
                setFilters(
                  { readFilter: selected ? filtersData[it]?.id : null },
                  "add",
                );
              }}
              className="w-full sm:w-auto lg:min-w-22.5"
            >
              {filtersData[it]?.label}
            </Tag>
          ))}
        </div>
        <SearchBar
          placeholder="جستجو از بین گفتگو‌ها"
          search={filters["search"]}
          onSearchChange={(search) => setFilters({ search }, "add")}
        />
      </div>
      {conversations.length > 0 ? (
        <div className="min-h-0 md:flex-1 md:overflow-y-auto">
          {conversations.map((conv) => (
            <ConversationItem
              key={conv.id}
              conversation={conv}
              isActive={conv.id === activeId}
              onSelect={onSelect}
            />
          ))}
          {hasNextPage ? <LoadMoreTrigger onVisible={handleLoadMore} /> : null}
          {isFetchingNextPage ? (
            <div className="py-12x flex justify-center">
              <LoadingSpinner />
            </div>
          ) : null}
        </div>
      ) : (
        <EmptyStateDefault
          description={
            filters["readFilter"] === "all"
              ? "هنوز هیچ گفتگویی آغاز نکرده اید"
              : filters["readFilter"] === "unread"
                ? "گفتگوی خوانده نشده‌ای ندارید"
                : "گفتگوی خوانده شده‌ای ندارید"
          }
        />
      )}
    </aside>
  );
};

export default ConversationList;
