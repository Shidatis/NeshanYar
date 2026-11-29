import Chatroom from "@/modules/dashboard/chat/Chatroom";
import { ListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";

const ChatPage = () => {
  return (
    <ListContainer
      url={GetApi.conversations.url}
      queryKey={GetApi.conversations.key}
      params={{
        readFilter: "all",
      }}
    >
      <Chatroom />
    </ListContainer>
  );
};

export default ChatPage;
