import { format, isToday, isYesterday } from 'date-fns';
import { Chat } from '../../services/api';
import { useAuthStore } from '../../store/auth.store';

interface ChatItemProps {
  chat: Chat;
  onClick: () => void;
}

export default function ChatItem({ chat, onClick }: ChatItemProps) {
  const currentUser = useAuthStore((state) => state.user);

  const otherUser = chat.members.find((m) => m.userId !== currentUser?.id)?.user;
  const chatName = chat.name || otherUser?.username || 'Unknown';

  const lastMessage = chat.messages?.[0];
  const lastMessageText = lastMessage
    ? `${lastMessage.sender.username}: ${lastMessage.content}`
    : '';

  const formatTime = (date: string) => {
    const d = new Date(date);
    if (isToday(d)) return format(d, 'HH:mm');
    if (isYesterday(d)) return 'Yesterday';
    return format(d, 'dd/MM');
  };

  return (
    <button
      onClick={onClick}
      className="w-full p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors text-left"
    >
      <div className="flex items-center gap-3">
        <div className="relative">
          <div className="w-12 h-12 bg-primary-500 rounded-full flex items-center justify-center text-white font-medium">
            {chatName.charAt(0).toUpperCase()}
          </div>
          {otherUser?.isOnline && (
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white dark:border-gray-800 rounded-full" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <h3 className="font-medium text-gray-800 dark:text-white truncate">{chatName}</h3>
            {lastMessage && (
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {formatTime(lastMessage.createdAt)}
              </span>
            )}
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{lastMessageText}</p>
        </div>
      </div>
    </button>
  );
}
