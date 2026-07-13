import { useEffect, useRef } from 'react';
import { useAuthStore } from '../store/auth.store';
import { useNotificationStore } from '../store/notification.store';
import { playNotificationSound } from '../utils/sounds';
import { getSocket } from '../services/socket';
import { Message } from '../services/api';

export function useNotifications() {
  const currentUser = useAuthStore((state) => state.user);
  const soundEnabled = useNotificationStore((state) => state.soundEnabled);
  const desktopEnabled = useNotificationStore((state) => state.desktopEnabled);
  const permission = useNotificationStore((state) => state.permission);
  const addNotification = useNotificationStore((state) => state.addNotification);
  const processedMessages = useRef(new Set<string>());

  useEffect(() => {
    if (!currentUser) return;

    const handleNewMessage = (message: Message) => {
      // Skip own messages
      if (message.sender.id === currentUser.id) return;

      // Skip already processed messages
      if (processedMessages.current.has(message.id)) return;
      processedMessages.current.add(message.id);

      // Limit set size
      if (processedMessages.current.size > 100) {
        const arr = Array.from(processedMessages.current);
        processedMessages.current = new Set(arr.slice(-50));
      }

      // Check if document is focused
      const isFocused = document.hasFocus();

      // Sound notification
      if (soundEnabled) {
        playNotificationSound();
      }

      // Browser notification (only when tab is not focused)
      if (desktopEnabled && permission === 'granted' && !isFocused) {
        try {
          const notification = new Notification(message.sender.username, {
            body: message.content,
            icon: '/vite.svg',
            tag: message.id,
          });

          notification.onclick = () => {
            window.focus();
            notification.close();
          };

          // Auto-close after 5 seconds
          setTimeout(() => notification.close(), 5000);
        } catch (e) {
          console.warn('Desktop notification failed:', e);
        }
      }

      // Toast notification
      addNotification({
        title: message.sender.username,
        message: message.content,
        type: 'message',
      });
    };

    const socket = getSocket();
    socket.on('message:new', handleNewMessage);

    return () => {
      socket.off('message:new', handleNewMessage);
    };
  }, [currentUser, soundEnabled, desktopEnabled, permission, addNotification]);
}
