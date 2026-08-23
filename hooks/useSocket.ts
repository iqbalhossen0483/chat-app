import { useAppDispatch } from "@/store";
import { chatApiSlice } from "@/store/api/chatApiSlice";
import { addNewMessage } from "@/store/slice/messageSlice";
import { Message } from "@/types/type";
import { useSession } from "next-auth/react";
import { useEffect, useRef } from "react";
import { io } from "socket.io-client";

export function useSocket() {
  const shouldScrollToBottomRef = useRef(false);
  const { data: session } = useSession();
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!session?.accessToken) return;

    const socketUrl = process.env.NEXT_PUBLIC_WEBSOCKET_URL;
    if (!socketUrl) return;

    const socket = io(socketUrl, {
      auth: {
        token: session.accessToken,
      },
    });

    socket.on("message:new", (message: Message) => {
      dispatch(
        addNewMessage({
          conversationId: message.conversation,
          messages: message,
        }),
      );
      shouldScrollToBottomRef.current = true;
      dispatch(chatApiSlice.util.invalidateTags(["Conversation"]));
    });

    socket.on("conversation:updated", () => {
      dispatch(chatApiSlice.util.invalidateTags(["Conversation"]));
    });

    return () => {
      socket.disconnect();
    };
  }, [session?.accessToken, dispatch]);

  return { shouldScrollToBottomRef };
}
