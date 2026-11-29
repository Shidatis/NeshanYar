"use client";
import { useListContainer } from "st/components/ListContainer";
import { IconDialog } from "icons";
import AddConversation from "@/modules/dashboard/chat/actions/createConversation/AddConversation";
import Tag from "st/components/Tag";
import { EmptyStateDefault, SearchBar } from "st/components/Table";
import LoadingSpinner from "st/components/LoadingSpinner";
import ConversationItem from "./ConversationItem";

const ConversationList = ({
  activeId,
  onSelect,
}: {
  activeId: string;
  onSelect: (id: string) => void;
}) => {
  const { data, setFilters, filters, isLoading } = useListContainer();
  const conversations = data?.data?.items ?? [];

  const filtersData: { id: string; label: string }[] = [
    { id: "all", label: "همه" },
    { id: "unread", label: "خوانده نشده" },
    { id: "read", label: "خوانده شده" },
  ];
  const readFilter = filters["readFilter"] ?? "all";
  if (isLoading) return <LoadingSpinner />;
  console.log("conversations", conversations);
  return (
    <aside className="border-border-subtle py-16x flex flex-col border-l md:w-67.5 lg:w-[320px]">
      <div className="gap-16x p-16x flex flex-col">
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
      <>
        {isLoading ? (
          <LoadingSpinner />
        ) : conversations.length > 0 ? (
          <div className="min-h-0 flex-1 overflow-y-auto">
            {conversations.map((conv) => (
              <ConversationItem
                key={conv.id}
                conversation={conv}
                isActive={conv.id === activeId}
                onSelect={onSelect}
              />
            ))}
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
      </>
    </aside>
  );
};

export default ConversationList;
