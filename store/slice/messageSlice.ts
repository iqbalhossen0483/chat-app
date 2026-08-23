import { Message } from "@/types/type";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

type initialState = {
  activeConversationId: string;
  conversations: {
    conversationId: string;
    messages: Message[];
    hasMore: boolean;
  }[];
};

type conversation = {
  conversationId: string;
  messages: Message[];
  hasMore: boolean;
};
type newMessage = {
  conversationId: string;
  messages: Message;
};

const initialState: initialState = {
  activeConversationId: "",
  conversations: [
    {
      conversationId: "",
      messages: [],
      hasMore: false,
    },
  ],
};

const messageSlice = createSlice({
  name: "message",
  initialState: initialState,
  reducers: {
    addNewMessage: (state, action: PayloadAction<newMessage>) => {
      const conversation = state.conversations.find(
        (conversation) =>
          conversation.conversationId === action.payload.conversationId,
      );
      if (conversation) {
        conversation.messages = [
          ...conversation.messages,
          action.payload.messages,
        ];
      }
    },
    updateLastMessage: (state, action: PayloadAction<newMessage>) => {
      const conversation = state.conversations.find(
        (conversation) =>
          conversation.conversationId === action.payload.conversationId,
      );
      if (conversation) {
        const latestMessage =
          conversation.messages[conversation.messages.length - 1];
        if (
          latestMessage &&
          latestMessage.conversation === action.payload.conversationId
        ) {
          conversation.messages[conversation.messages.length - 1] =
            action.payload.messages;
        }
      }
    },
    setActiveConversationId: (state, action: PayloadAction<string>) => {
      state.activeConversationId = action.payload;
    },
    addMessages: (state, action: PayloadAction<conversation>) => {
      const conversation = state.conversations.find(
        (conversation) =>
          conversation.conversationId === action.payload.conversationId,
      );
      if (conversation) {
        conversation.messages = [
          ...action.payload.messages,
          ...conversation.messages,
        ];
        conversation.hasMore = action.payload.hasMore;
      } else {
        state.conversations.push({
          conversationId: action.payload.conversationId,
          messages: action.payload.messages,
          hasMore: action.payload.hasMore,
        });
      }
    },
  },
});

export const {
  addNewMessage,
  updateLastMessage,
  setActiveConversationId,
  addMessages,
} = messageSlice.actions;
export default messageSlice.reducer;
