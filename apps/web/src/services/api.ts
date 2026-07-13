import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export interface User {
  id: string;
  email: string;
  username: string;
  avatar?: string;
  isOnline: boolean;
  lastSeenAt?: string;
}

export interface Chat {
  id: string;
  name?: string;
  isGroup: boolean;
  createdAt: string;
  updatedAt: string;
  members: ChatMember[];
  messages: Message[];
}

export interface ChatMember {
  id: string;
  userId: string;
  chatId: string;
  role: string;
  user: User;
}

export interface Message {
  id: string;
  content: string;
  type: string;
  fileUrl?: string;
  editedAt?: string;
  createdAt: string;
  sender: User;
  chatId: string;
}

// Auth API
export const authApi = {
  register: (data: { email: string; username: string; password: string }) =>
    api.post<{ user: User; token: string }>('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post<{ user: User; token: string }>('/auth/login', data),
  getMe: () => api.get<User>('/auth/me'),
};

// Users API
export const usersApi = {
  search: (query: string) =>
    api.get<User[]>('/users/search', { params: { q: query } }),
  getById: (id: string) => api.get<User>(`/users/${id}`),
};

// Chats API
export const chatsApi = {
  getAll: () => api.get<Chat[]>('/chats'),
  getById: (id: string) => api.get<Chat>(`/chats/${id}`),
  create: (data: { name?: string; memberIds: string[]; isGroup?: boolean }) =>
    api.post<Chat>('/chats', data),
};

// Messages API
export const messagesApi = {
  getByChat: (chatId: string, cursor?: string) =>
    api.get<Message[]>(`/chats/${chatId}/messages`, {
      params: { cursor },
    }),
  send: (chatId: string, content: string, type?: string, fileUrl?: string) =>
    api.post<Message>(`/chats/${chatId}/messages`, { content, type, fileUrl }),
  update: (chatId: string, messageId: string, content: string) =>
    api.patch<Message>(`/chats/${chatId}/messages/${messageId}`, { content }),
  delete: (chatId: string, messageId: string) =>
    api.delete(`/chats/${chatId}/messages/${messageId}`),
  uploadFile: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post<{ url: string; filename: string }>('/uploads', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

export default api;
