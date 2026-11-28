"use client";
// import { useListContainer } from "st/components/ListContainer";
import { IconDialog } from "icons";
import AddConversation from "@/modules/dashboard/chat/actions/createConversation/AddConversation";
// import { Tag } from "st/components/TagGroup";

const ConversationList = () => {
  //   const { data, setFilters, filters } = useListContainer();

  //   const filtersData: { id: string; label: string }[] = [
  //     { id: "all", label: "همه" },
  //     { id: "unread", label: "خوانده نشده" },
  //     { id: "read", label: "خوانده شده" },
  //   ];
  return (
    <aside className="border-border-subtle py-16x flex w-67.5 flex-col border-l">
      <div className="gap-16x p-16x flex flex-col">
        <div className="flex flex-row items-center justify-between">
          <div className="gap-8x flex flex-row items-center">
            <IconDialog width={24} height={24} />
            <h5 className="heading-b5 text-font-default">گفتگو‌ها</h5>
          </div>
          <AddConversation />
        </div>
        {/* <div className="gap-8x flex flex-col flex-wrap sm:flex-row sm:items-center">
          {Object.keys(filtersData).map((it) => (
            // <Tag
            //   key={it?.id}
            //   // selected={filters["status"] === it}
            //   // onChange={(selected) =>
            //   //   setFilters({ status: selected ? it : null }, "add")
            //   // }
            //   className="w-full sm:w-auto"
            // >
            //   {filtersData[it]?.label}
            // </Tag>
          ))}
        </div> */}
      </div>
    </aside>
  );
};

export default ConversationList;
