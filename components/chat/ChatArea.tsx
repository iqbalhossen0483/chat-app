import { useLazyGetMessagesQuery } from "@/store/api/chatApiSlice";
import { Conversation, SingleConversationApiResponse } from "@/types/type";
import { useEffect, useRef, useState } from "react";
import ChatInputForm from "./ChatInputForm";
import ChatMessagesList from "./ChatMessagesList";
import GroupChatHeader from "./GroupChatHeader";
import SingleChatHeader from "./SingleChatHeader";

interface ChatAreaProps {
  conversation: Conversation;
  currentUserId?: string;
  onBack?: () => void;
}

export default function ChatArea({
  conversation,
  currentUserId,
  onBack,
}: ChatAreaProps) {
  const [data, setData] = useState<SingleConversationApiResponse>({
    messages: [],
    hasMore: false,
  });
  const [error, setError] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [fetchMessages] = useLazyGetMessagesQuery();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [isUserScrolledUp, setIsUserScrolledUp] = useState(false);
  const [isFetchingMore, setIsFetchingMore] = useState(false);

  useEffect(() => {
    async function loadInitialMessage() {
      try {
        setIsLoading(true);
        const result = await fetchMessages({
          conversationId: conversation._id,
          limit: 10,
        }).unwrap();
        setData({ messages: result.messages, hasMore: result.hasMore });
      } catch (err: unknown) {
        console.error(err);
        setError(true);
      } finally {
        setIsLoading(false);
      }
    }
    loadInitialMessage();
  }, [conversation._id, fetchMessages]);

  async function fetchMoreMessages() {
    try {
      setIsFetchingMore(true);
      const result = await fetchMessages({
        conversationId: conversation._id,
        limit: 10,
        before: data.messages[0]._id,
      }).unwrap();
      setData((prev) => ({
        messages: [...prev.messages, ...result.messages],
        hasMore: result.hasMore,
      }));
    } catch (err: unknown) {
      console.error(err);
      setError(true);
    } finally {
      setIsFetchingMore(false);
    }
  }

  const handleScroll = () => {
    if (!scrollContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } =
      scrollContainerRef.current;

    // bottom detection
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 80;
    setIsUserScrolledUp(!isAtBottom);

    // top detection
    const isAtTop = scrollTop <= 50;
    if (isAtTop && data.hasMore && !isFetchingMore) {
      fetchMoreMessages();
    }
  };

  useEffect(() => {
    if (!isUserScrolledUp) {
      messagesEndRef.current?.scrollIntoView();
    }
  }, [data, isUserScrolledUp]);

  const isGroup = conversation.type === "group";

  return (
    <div className="flex-1 flex flex-col h-full bg-background relative overflow-hidden">
      {/* Header */}
      {isGroup ? (
        <GroupChatHeader conversation={conversation} onBack={onBack} />
      ) : (
        <SingleChatHeader conversation={conversation} onBack={onBack} />
      )}

      {/* Messages List Area */}
      <ChatMessagesList
        messages={data.messages}
        isLoading={isLoading}
        error={error}
        currentUserId={currentUserId}
        messagesEndRef={messagesEndRef}
        scrollContainerRef={scrollContainerRef}
        onScroll={handleScroll}
        isFetchingMore={isFetchingMore}
      />

      {/* Message Input Form */}
      <ChatInputForm conversationId={conversation._id} />
    </div>
  );
}
