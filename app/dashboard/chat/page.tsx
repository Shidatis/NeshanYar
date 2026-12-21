import Chatroom from "@/modules/dashboard/chat/Chatroom";
import { ChatSocketProvider } from "@/modules/dashboard/chat/ChatSocketProvider";
import { InfiniteListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";

const ChatPage = () => {
  return (
    <InfiniteListContainer
      url={GetApi.conversations.url}
      queryKey={GetApi.conversations.key}
      params={{ readFilter: "all" }}
      defaultPageSize={20}
    >
      <ChatSocketProvider
        url={process.env.NEXT_PUBLIC_API_URL!}
        namespace="/customer-chat"
        withCredentials
      >
        <Chatroom />
      </ChatSocketProvider>
    </InfiniteListContainer>
  );
};

export default ChatPage;
