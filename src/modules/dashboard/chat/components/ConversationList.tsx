"use client";
import { useListContainer } from "st/components/ListContainer";
import { IconDialog } from "icons";
import AddConversation from "@/modules/dashboard/chat/actions/createConversation/AddConversation";
import Tag from "st/components/Tag";
import { SearchBar } from "st/components/Table";
import LoadingSpinner from "st/components/LoadingSpinner";
import ConversationItem from "./ConversationItem";
import { useState } from "react";
// import { Tag } from "st/components/TagGroup";

const ConversationList = () => {
  const [activeId, setActiveId] = useState<string | null>(null);
  const { data, setFilters, filters, isLoading } = useListContainer();
  const conversations = data?.data?.items;

  const filtersData: { id: string; label: string }[] = [
    { id: "all", label: "همه" },
    { id: "unread", label: "خوانده نشده" },
    { id: "read", label: "خوانده شده" },
  ];
  if (isLoading) return <LoadingSpinner />;
  return (
    <aside className="border-border-subtle py-16x flex flex-col border-l md:w-67.5 lg:w-[320px]">
      <div className="gap-16x p-16x flex flex-col">
        <div className="flex flex-row items-center justify-between">
          <div className="gap-8x flex flex-row items-center">
            <IconDialog width={24} height={24} />
            <h5 className="heading-b5 text-font-default">گفتگو‌ها</h5>
          </div>
          <AddConversation />
        </div>
        <div className="gap-8x flex flex-col flex-wrap sm:flex-row sm:items-center">
          {Object.keys(filtersData).map((it) => (
            <Tag
              key={it}
              selected={filters["status"] === it}
              onChange={(selected) =>
                setFilters({ status: selected ? it : null }, "add")
              }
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
        {conversations.length > 0 ? (
          <>
            {conversations.map((conv) => (
              <ConversationItem
                conversation={conv}
                key={conv.id}
                onTogglePin={() => console.log(`pinned ${conv.id}`)}
                onSelect={() => setActiveId(conv.id)}
                isActive={conv.id === activeId}
              />
            ))}
          </>
        ) : (
          <p className="body-base text-font-error text-center">
            هنوز هیچ گفتگویی آغاز نکرده اید
          </p>
        )}
      </>
    </aside>
  );
};

export default ConversationList;
