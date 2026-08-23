import { Message } from "@/types/type";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

type initialState = {
  messages: Message[];
  hasMore: boolean;
  converstaionId: string;
};

const initialState: initialState = {
  messages: [],
  hasMore: false,
  converstaionId: "",
};

const messageSlice = createSlice({
  name: "message",
  initialState: initialState,
  reducers: {
    setMessages: (state, action: PayloadAction<Message[]>) => {
      state.messages = action.payload;
    },
    setHasMore: (state, action: PayloadAction<boolean>) => {
      state.hasMore = action.payload;
    },
    addOldMessages: (state, action: PayloadAction<Message[]>) => {
      state.messages = [...action.payload, ...state.messages];
    },
    addNewMessage: (state, action: PayloadAction<Message>) => {
      state.messages = [...state.messages, action.payload];
    },
    updateLastMessage: (state, action: PayloadAction<Message>) => {
      const latestMessage = state.messages[state.messages.length - 1];
      if (
        latestMessage &&
        latestMessage.conversation === action.payload.conversation
      ) {
        state.messages[state.messages.length - 1] = action.payload;
      }
    },
    setConversationId: (state, action: PayloadAction<string>) => {
      state.converstaionId = action.payload;
    },
  },
});

export const {
  setMessages,
  setHasMore,
  addOldMessages,
  addNewMessage,
  updateLastMessage,
  setConversationId,
} = messageSlice.actions;
export default messageSlice.reducer;
