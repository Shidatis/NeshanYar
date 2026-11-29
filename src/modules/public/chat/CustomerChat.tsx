// // chat/customer/CustomerChatroom.tsx
// "use client";
// import LoadingSpinner from "st/components/LoadingSpinner";
// import { useApiQuery } from "st/hooks/useApi";
// import MessageList from "src/modules/dashboard/chat/components/message/MessageList";
// import MessageInput from "src/modules/dashboard/chat/components/message/MessageInput";

// const CustomerChat = ({ token }: { token: string }) => {
//   const queryKey = ["public-conversation", token];
//   const { data, isLoading, isError } = useApiQuery<{
//     data: CustomerConversation;
//   }>({
//     url: PublicApi.conversation(token), // آدرس حدسی
//     queryKey,
//     refetchInterval: 5000, // تا وقتی سوکت نیست
//   });
//   const conversation = data?.data;

//   if (isLoading)
//     return (
//       <FullScreen>
//         <LoadingSpinner />
//       </FullScreen>
//     );
//   if (isError || !conversation)
//     return <FullScreen>این لینک معتبر نیست یا منقضی شده است.</FullScreen>;

//   const isClosed =
//     conversation.status === "ended" || conversation.accessRevoked;

//   return (
//     <main className="flex h-dvh flex-col">
//       <header className="p-16x border-border-subtle shrink-0 border-b">
//         <h1 className="heading-b6 text-font-default">
//           {conversation.businessName}
//         </h1>
//         <p className="body-sm text-font-neutral">{conversation.subject}</p>
//       </header>
//       <MessageList messages={conversation.messages} viewerSide="customer" />
//       <MessageInput
//         sendUrl={PublicApi.sendMessage(token)}
//         invalidateQueries={[queryKey]}
//         disabled={isClosed}
//       />
//     </main>
//   );
// };

// export default CustomerChat;
