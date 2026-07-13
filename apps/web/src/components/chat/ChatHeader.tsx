import { useTranslation } from 'react-i18next';
import { Chat } from '../../services/api';
import { useAuthStore } from '../../store/auth.store';

interface ChatHeaderProps {
  chat: Chat;
}

export default function ChatHeader({ chat }: ChatHeaderProps) {
  const { t } = useTranslation();
  const currentUser = useAuthStore((state) => state.user);
  const otherUser = chat.members.find((m) => m.userId !== currentUser?.id)?.user;

  const chatName = chat.name || otherUser?.username || 'Unknown';
  const isOnline = otherUser?.isOnline;

  return (
    <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 transition-colors">
      <div className="flex items-center gap-3">
        <div className="relative">
          <div className="w-10 h-10 bg-primary-500 rounded-full flex items-center justify-center text-white font-medium">
            {chatName.charAt(0).toUpperCase()}
          </div>
          {isOnline && (
            <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-white dark:border-gray-800 rounded-full" />
          )}
        </div>
        <div>
          <h2 className="font-semibold text-gray-800 dark:text-white">{chatName}</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {isOnline ? t('chat.online') : t('chat.offline')}
          </p>
        </div>
      </div>
    </div>
  );
}
