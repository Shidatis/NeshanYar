import Chatroom from "@/modules/dashboard/chat/Chatroom";
import { ChatSocketProvider } from "@/modules/dashboard/chat/ChatSocketProvider";
import { ListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";

const ChatPage = () => {
  return (
    <ListContainer
      url={GetApi.conversations.url}
      queryKey={GetApi.conversations.key}
      params={{ readFilter: "all" }}
    >
      <ChatSocketProvider
        url={process.env.NEXT_PUBLIC_API_URL!}
        namespace="/customer-chat"
        withCredentials
      >
        <Chatroom />
      </ChatSocketProvider>
    </ListContainer>
  );
};

export default ChatPage;
