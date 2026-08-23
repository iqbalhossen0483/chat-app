import { useAppDispatch, useAppSelector } from "@/store";
import { useLazyGetMessagesQuery } from "@/store/api/chatApiSlice";
import {
  addOldMessages,
  setConversationId,
  setHasMore,
  setMessages,
} from "@/store/slice/messageSlice";
import { Conversation } from "@/types/type";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import ChatInputForm from "./ChatInputForm";
import ChatMessagesList from "./ChatMessagesList";
import GroupChatHeader from "./GroupChatHeader";
import SingleChatHeader from "./SingleChatHeader";

interface ChatAreaProps {
  conversation: Conversation;
  currentUserId?: string;
  onBack?: () => void;
  shouldScrollToBottomRef: React.RefObject<boolean>;
}

export default function ChatArea({
  conversation,
  currentUserId,
  onBack,
  shouldScrollToBottomRef,
}: ChatAreaProps) {
  const [error, setError] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [fetchMessages] = useLazyGetMessagesQuery();
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const isInitialLoadRef = useRef(true);
  const previousScrollRef = useRef({ height: 0, top: 0 });
  const dispatch = useAppDispatch();
  const { messages, hasMore, converstaionId } = useAppSelector(
    (state) => state.message,
  );

  useEffect(() => {
    async function loadInitialMessage() {
      try {
        setIsLoading(true);
        const data = await fetchMessages({
          conversationId: conversation._id,
          limit: 10,
        }).unwrap();

        dispatch(setMessages(data.messages));
        dispatch(setHasMore(data.hasMore));
        dispatch(setConversationId(conversation._id));
      } catch (err: unknown) {
        console.error(err);
        setError(true);
      } finally {
        setIsLoading(false);
      }
    }
    loadInitialMessage();
    isInitialLoadRef.current = true;
  }, [conversation._id, dispatch, fetchMessages]);

  async function loadOlderMessages() {
    try {
      const container = scrollContainerRef.current;
      if (!container) return;

      // Save current position BEFORE fetching
      previousScrollRef.current = {
        height: container.scrollHeight,
        top: container.scrollTop,
      };

      setIsFetchingMore(true);

      const oldestMessage = messages[0];
      const data = await fetchMessages({
        conversationId: conversation._id,
        limit: 10,
        before: oldestMessage._id,
      }).unwrap();

      dispatch(addOldMessages(data.messages));
      dispatch(setHasMore(data.hasMore));
    } catch (err: unknown) {
      console.error(err);
      setError(true);
    } finally {
      setIsFetchingMore(false);
    }
  }

  const handleScroll = () => {
    if (!scrollContainerRef.current) return;
    const { scrollTop } = scrollContainerRef.current;

    isNearBottom();

    // top detection
    const isAtTop = scrollTop <= 50;
    if (
      isAtTop &&
      hasMore &&
      !isFetchingMore &&
      converstaionId === conversation._id
    ) {
      loadOlderMessages();
    }
  };

  // initial load scroll to bottom
  useEffect(() => {
    if (isLoading || messages.length === 0) return;
    if (!isInitialLoadRef.current || !messagesEndRef.current) return;

    messagesEndRef.current.scrollIntoView({ behavior: "instant" });
    isInitialLoadRef.current = false;
  }, [messages, isLoading]);

  // if user near bottom, scroll to bottom
  const isNearBottom = () => {
    const container = scrollContainerRef.current;

    if (!container) return false;

    return (
      container.scrollHeight - container.scrollTop - container.clientHeight <=
      80
    );
  };
  function prepareForNewMessage() {
    shouldScrollToBottomRef.current = isNearBottom();
  }
  useEffect(() => {
    if (!shouldScrollToBottomRef.current || !messagesEndRef.current) return;
    console.log("every message scroll");
    messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    shouldScrollToBottomRef.current = false;
  }, [messages, shouldScrollToBottomRef]);

  // preserve scroll position when older messages are loaded
  useLayoutEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const { height, top } = previousScrollRef.current;
    if (!height) return;
    console.log("preserve scroll");
    const heightDifference = container.scrollHeight - height;
    container.scrollTop = top + heightDifference;

    previousScrollRef.current = {
      height: 0,
      top: 0,
    };
  }, [messages]);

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
        messages={messages}
        isLoading={isLoading}
        error={error}
        currentUserId={currentUserId}
        messagesEndRef={messagesEndRef}
        scrollContainerRef={scrollContainerRef}
        onScroll={handleScroll}
        isFetchingMore={isFetchingMore}
      />

      {/* Message Input Form */}
      <ChatInputForm
        conversationId={conversation._id}
        onNewMessage={prepareForNewMessage}
      />
    </div>
  );
}
