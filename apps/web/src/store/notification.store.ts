import { create } from 'zustand';

export interface ToastNotification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'error' | 'message';
  timestamp: number;
  chatId?: string;
  senderName?: string;
}

interface NotificationState {
  notifications: ToastNotification[];
  permission: NotificationPermission;
  soundEnabled: boolean;
  desktopEnabled: boolean;
  requestPermission: () => Promise<void>;
  setSoundEnabled: (enabled: boolean) => void;
  setDesktopEnabled: (enabled: boolean) => void;
  addNotification: (n: Omit<ToastNotification, 'id' | 'timestamp'>) => void;
  removeNotification: (id: string) => void;
  clearAll: () => void;
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: [],
  permission: typeof Notification !== 'undefined' ? Notification.permission : 'default',
  soundEnabled: localStorage.getItem('soundEnabled') !== 'false',
  desktopEnabled: localStorage.getItem('desktopEnabled') !== 'false',

  requestPermission: async () => {
    if (typeof Notification === 'undefined') return;
    const result = await Notification.requestPermission();
    set({ permission: result });
  },

  setSoundEnabled: (enabled) => {
    localStorage.setItem('soundEnabled', String(enabled));
    set({ soundEnabled: enabled });
  },

  setDesktopEnabled: (enabled) => {
    localStorage.setItem('desktopEnabled', String(enabled));
    set({ desktopEnabled: enabled });
  },

  addNotification: (n) => {
    const id = crypto.randomUUID();
    const toast: ToastNotification = {
      ...n,
      id,
      timestamp: Date.now(),
    };

    set((state) => ({
      notifications: [toast, ...state.notifications].slice(0, 20),
    }));

    // Auto-remove after 5 seconds
    setTimeout(() => {
      get().removeNotification(id);
    }, 5000);
  },

  removeNotification: (id) => {
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    }));
  },

  clearAll: () => {
    set({ notifications: [] });
  },
}));
