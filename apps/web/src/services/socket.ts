import { io, Socket } from 'socket.io-client';
import { Message } from './api';

let socket: Socket | null = null;

export const getSocket = (): Socket => {
  if (!socket) {
    const token = localStorage.getItem('token');
    socket = io('/', {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    socket.on('connect', () => {
      console.log('Socket connected');
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
    });
  }
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

// Chat events
export const joinChat = (chatId: string) => {
  getSocket().emit('chat:join', { chatId });
};

export const leaveChat = (chatId: string) => {
  getSocket().emit('chat:leave', { chatId });
};

// Message events
export const sendMessage = (chatId: string, content: string, type?: string, fileUrl?: string): Promise<Message> => {
  return new Promise((resolve, reject) => {
    getSocket().emit('message:send', { chatId, content, type, fileUrl }, (response: Message | { error: string }) => {
      if ('error' in response) {
        reject(new Error(response.error));
      } else {
        resolve(response);
      }
    });
  });
};

export const editMessage = (chatId: string, messageId: string, content: string): Promise<Message> => {
  return new Promise((resolve, reject) => {
    getSocket().emit('message:edit', { chatId, messageId, content }, (response: Message | { error: string }) => {
      if ('error' in response) {
        reject(new Error(response.error));
      } else {
        resolve(response);
      }
    });
  });
};

export const deleteMessage = (chatId: string, messageId: string): Promise<{ id: string }> => {
  return new Promise((resolve, reject) => {
    getSocket().emit('message:delete', { chatId, messageId }, (response: { id: string } | { error: string }) => {
      if ('error' in response) {
        reject(new Error(response.error));
      } else {
        resolve(response);
      }
    });
  });
};

// Typing events
export const startTyping = (chatId: string) => {
  getSocket().emit('typing:start', { chatId });
};

export const stopTyping = (chatId: string) => {
  getSocket().emit('typing:stop', { chatId });
};

// Event listeners
export const onNewMessage = (callback: (message: Message) => void) => {
  getSocket().on('message:new', callback);
};

export const onMessageUpdated = (callback: (message: Message) => void) => {
  getSocket().on('message:updated', callback);
};

export const onMessageDeleted = (callback: (data: { id: string }) => void) => {
  getSocket().on('message:deleted', callback);
};

export const onUserOnline = (callback: (data: { userId: string }) => void) => {
  getSocket().on('user:online', callback);
};

export const onUserOffline = (callback: (data: { userId: string }) => void) => {
  getSocket().on('user:offline', callback);
};

export const onTypingStarted = (callback: (data: { userId: string; chatId: string }) => void) => {
  getSocket().on('typing:started', callback);
};

export const onTypingStopped = (callback: (data: { userId: string; chatId: string }) => void) => {
  getSocket().on('typing:stopped', callback);
};

// Cleanup
export const removeAllListeners = () => {
  if (socket) {
    socket.removeAllListeners();
  }
};
