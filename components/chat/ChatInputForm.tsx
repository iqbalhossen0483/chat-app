import Button from "@/components/ui/Button";
import { errorHandler } from "@/services/error/errorHandler";
import { useAppDispatch } from "@/store";
import { useSendMessageMutation } from "@/store/api/chatApiSlice";
import { addNewMessage } from "@/store/slice/messageSlice";
import { Send } from "lucide-react";
import { useSession } from "next-auth/react";
import React, { useState } from "react";

interface ChatInputFormProps {
  conversationId: string;
  onNewMessage: () => void;
}

export default function ChatInputForm({
  conversationId,
  onNewMessage,
}: ChatInputFormProps) {
  const [text, setText] = useState("");
  const [sendMessage, { isLoading: isSending }] = useSendMessageMutation();
  const dispatch = useAppDispatch();
  const session = useSession();
  const currentUserId = session.data?.user?.id as string;

  const handleSend = async (e: React.SubmitEvent) => {
    e.preventDefault();
    if (!text.trim() || isSending) return;

    try {
      setText("");
      onNewMessage();
      dispatch(
        addNewMessage({
          conversationId: conversationId,
          messages: {
            _id: Date.now().toString(),
            text,
            status: "sending",
            conversation: conversationId,
            createdAt: new Date().toISOString(),
            sender: currentUserId,
          },
        }),
      );

      await sendMessage({
        conversationId,
        text: text.trim(),
      }).unwrap();
    } catch (err) {
      errorHandler(err, "Failed to send message");
    }
  };

  return (
    <div className="p-4 border-t border-border bg-surface/80 backdrop-blur-md">
      <form onSubmit={handleSend} className="flex items-center gap-2">
        <input
          type="text"
          placeholder={isSending ? "Sending..." : "Type a message..."}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="flex-1 rounded-xl bg-background border border-border px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all"
        />
        <Button
          type="submit"
          variant="primary"
          isLoading={isSending}
          disabled={!text.trim() || isSending}
          className="px-5 py-3 rounded-xl flex items-center justify-center"
        >
          <Send className="w-4 h-4" />
        </Button>
      </form>
    </div>
  );
}
