import Typography from "@/components/ui/Typography";
import { Message } from "@/types/type";
import { LoaderPinwheel, Users } from "lucide-react";
import { RefObject } from "react";
import MessageBubble from "./MessageBubble";

interface ChatMessagesListProps {
  messages: Message[];
  isLoading: boolean;
  error: boolean;
  currentUserId?: string;
  messagesEndRef?: RefObject<HTMLDivElement | null>;
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
  onScroll: () => void;
  isFetchingMore: boolean;
}

export default function ChatMessagesList({
  messages,
  isLoading,
  error,
  currentUserId,
  messagesEndRef,
  scrollContainerRef,
  onScroll,
  isFetchingMore,
}: ChatMessagesListProps) {
  return (
    <div
      ref={scrollContainerRef}
      onScroll={onScroll}
      className="flex-1 overflow-y-auto p-6 space-y-3"
    >
      {isFetchingMore && (
        <div className="flex justify-center">
          <LoaderPinwheel className="animate-spin text-gray-600 dark:text-white size-5" />
        </div>
      )}
      {isLoading ? (
        <div className="flex items-center justify-center h-full">
          <Typography
            variant="caption"
            className="text-xs text-muted-foreground animate-pulse"
          >
            Loading messages...
          </Typography>
        </div>
      ) : error ? (
        <div className="flex items-center justify-center h-full">
          <Typography
            variant="caption"
            className="text-xs text-red-500 font-medium"
          >
            Failed to load messages. Please try again.
          </Typography>
        </div>
      ) : messages.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-full text-center">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-3">
            <Users className="w-8 h-8" />
          </div>
          <Typography
            variant="h4"
            className="text-sm font-semibold text-foreground mb-1"
          >
            No messages yet
          </Typography>
          <Typography
            variant="caption"
            className="text-xs text-muted-foreground max-w-xs"
          >
            Send a message below to start the conversation!
          </Typography>
        </div>
      ) : (
        messages.map((msg, index) => (
          <MessageBubble
            key={index}
            message={msg}
            currentUserId={currentUserId as string}
          />
        ))
      )}
      <div ref={messagesEndRef} />
    </div>
  );
}
