import { create } from 'zustand';
import { chatsApi, messagesApi, Chat, Message } from '../services/api';
import {
  joinChat,
  leaveChat,
  onNewMessage,
  onMessageUpdated,
  onMessageDeleted,
  getSocket,
} from '../services/socket';

interface ChatState {
  chats: Chat[];
  currentChat: Chat | null;
  messages: Message[];
  isLoading: boolean;
  fetchChats: () => Promise<void>;
  setCurrentChat: (chat: Chat | null) => void;
  loadMessages: (chatId: string) => Promise<void>;
  addMessage: (message: Message) => void;
  updateMessage: (message: Message) => void;
  removeMessage: (messageId: string) => void;
  createChat: (memberIds: string[], name?: string) => Promise<Chat>;
}

let registeredHandlers: Array<{ event: string; handler: (...args: any[]) => void }> = [];

function removeSocketListeners() {
  const s = getSocket();
  registeredHandlers.forEach(({ event, handler }) => s.off(event, handler));
  registeredHandlers = [];
}

export const useChatStore = create<ChatState>((set, get) => ({
  chats: [],
  currentChat: null,
  messages: [],
  isLoading: false,

  fetchChats: async () => {
    set({ isLoading: true });
    try {
      const { data } = await chatsApi.getAll();
      set({ chats: data, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  setCurrentChat: (chat) => {
    const prevChat = get().currentChat;
    if (prevChat) {
      leaveChat(prevChat.id);
    }

    removeSocketListeners();
    set({ currentChat: chat, messages: [] });

    if (chat) {
      joinChat(chat.id);

      const handleNew = (message: Message) => {
        if (message.chatId === chat.id) {
          get().addMessage(message);
        }
      };

      const handleUpdated = (message: Message) => {
        if (message.chatId === chat.id) {
          get().updateMessage(message);
        }
      };

      const handleDeleted = (data: { id: string }) => {
        get().removeMessage(data.id);
      };

      onNewMessage(handleNew);
      onMessageUpdated(handleUpdated);
      onMessageDeleted(handleDeleted);

      registeredHandlers = [
        { event: 'message:new', handler: handleNew },
        { event: 'message:updated', handler: handleUpdated },
        { event: 'message:deleted', handler: handleDeleted },
      ];
    }
  },

  loadMessages: async (chatId) => {
    set({ isLoading: true });
    try {
      const { data } = await messagesApi.getByChat(chatId);
      set({ messages: data.reverse(), isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  addMessage: (message) => {
    set((state) => ({
      messages: [...state.messages, message],
    }));
  },

  updateMessage: (message) => {
    set((state) => ({
      messages: state.messages.map((m) =>
        m.id === message.id ? message : m
      ),
    }));
  },

  removeMessage: (messageId) => {
    set((state) => ({
      messages: state.messages.filter((m) => m.id !== messageId),
    }));
  },

  createChat: async (memberIds, name) => {
    const { data } = await chatsApi.create({ memberIds, name });
    set((state) => ({
      chats: [data, ...state.chats],
    }));
    return data;
  },
}));
